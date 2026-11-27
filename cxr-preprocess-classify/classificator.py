import torch
import torchxrayvision as xrv
import numpy as np
from PIL import Image
from torch import nn
from torchvision import transforms

# Thresholds from notebook threshold-search on the validation set
BEST_THRESHOLDS = [0.70, 0.75, 0.65, 0.85, 0.75, 0.80, 0.85, 0.75, 0.50]

class Classificator:
    def __init__(self, weights_path: str = "best_classificator.pth"):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

        self.model = xrv.models.ResNet(weights='resnet50-res512-all')
        self.model.op_threshs = None

        num_features = self.model.model.fc.in_features
        self.model.model.fc = nn.Linear(in_features=num_features, out_features=9)

        state_dict = torch.load(weights_path, map_location=self.device, weights_only=True)
        self.model.load_state_dict(state_dict)
        self.model.to(self.device)
        self.model.eval()

        self.transform = transforms.Compose([
            transforms.Resize((512, 512)),
        ])

    def _to_tensor(self, pil_img: Image.Image) -> torch.Tensor:
        img_np = np.array(pil_img, dtype=np.float32)
        img_np = (img_np / 255.0) * 2048.0 - 1024.0 
        img_np = np.expand_dims(img_np, axis=0)        
        return torch.from_numpy(img_np).unsqueeze(0).to(self.device) 

    def classifier_passes(self, probs) -> bool:
        return any(probs[i] > BEST_THRESHOLDS[i] for i in range(8))

    @torch.no_grad()
    def get_probs(self, image: np.ndarray) -> np.ndarray:
        pil_img = Image.fromarray(image.astype(np.uint8)).convert("L")
        pil_img = self.transform(pil_img)
        tensor = self._to_tensor(pil_img)
        outputs = self.model(tensor)
        return torch.sigmoid(outputs).cpu().squeeze(0).numpy()

    @torch.no_grad()
    def predict(self, image: np.ndarray) -> list[dict]:
        pil_img = Image.fromarray(image.astype(np.uint8)).convert("L")
        pil_img = self.transform(pil_img)
        tensor = self._to_tensor(pil_img)
        outputs = self.model(tensor)
        probs = torch.sigmoid(outputs).cpu().squeeze(0).tolist()

        result = [{"class_id": i, "confidence": round(prob * 100, 2)} for i, prob in enumerate(probs)]
        result.sort(key=lambda x: x["confidence"], reverse=True)
        return result
