import cv2
import numpy as np
import torch
import torchxrayvision as xrv


class PreprocessImage:
    def __init__(self):
        self.model = xrv.baseline_models.chestx_det.PSPNet()
        self.model.eval()

    def mask_lungs(self, img):
        orig_h, orig_w = img.shape[:2]

        img_gray = img.mean(2)[None, ...]
        img_norm = xrv.datasets.normalize(img_gray, 255)

        img_resized = cv2.resize(img_norm[0], (512, 512))
        img_tensor = torch.from_numpy(img_resized).unsqueeze(0).unsqueeze(0).float()

        with torch.no_grad():
            preds = self.model(img_tensor)

        preds = torch.sigmoid(preds)
        preds = (preds >= 0.5).float()

        mask = preds[0, 4:6].sum(0).cpu().numpy().astype(np.uint8)
        mask = cv2.resize(mask, (orig_w, orig_h))

        coords = cv2.findNonZero(mask)
        if coords is None:
            return {"x_min": 0, "y_min": 0, "x_max": orig_w, "y_max": orig_h}

        x, y, w, h = cv2.boundingRect(coords)

        center_x = x + w // 2
        center_y = y + h // 2

        w = int(w * 1.30)
        h = int(h * 1.30)
        target_size = max(h, w)

        x = center_x - target_size // 2
        y = center_y - target_size // 2

        x_min = max(0, x)
        y_min = max(0, y)
        x_max = min(orig_w, x + target_size)
        y_max = min(orig_h, y + target_size)

        return {"x_min": x_min, "y_min": y_min, "x_max": x_max, "y_max": y_max}

    def square_image(self, img):
        h, w = img.shape[:2]

        if h != w:
            target_size = max(h, w)
            delta_w = target_size - w
            delta_h = target_size - h

            top, bottom = delta_h // 2, delta_h - (delta_h // 2)
            left, right = delta_w // 2, delta_w - (delta_w // 2)

            square_img = cv2.copyMakeBorder(
                img, top, bottom, left, right, cv2.BORDER_REPLICATE
            )
            return {"img": square_img, "top": top, "left": left}

        return {"img": img, "top": 0, "left": 0}

    def process(self, img):
        sq_data = self.square_image(img)
        img_sq = sq_data["img"]

        m_data = self.mask_lungs(img_sq)
        x1, y1, x2, y2 = m_data["x_min"], m_data["y_min"], m_data["x_max"], m_data["y_max"]

        if (x2 - x1 < 1) or (y2 - y1 < 1):
            return None

        cropped = img_sq[y1:y2, x1:x2]
        if cropped.size == 0:
            return None

        final_img = cv2.resize(cropped, (1024, 1024), interpolation=cv2.INTER_LANCZOS4)
        return final_img