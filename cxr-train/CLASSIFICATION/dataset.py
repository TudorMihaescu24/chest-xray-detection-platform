import os
import torch
import numpy as np
import pandas as pd
from PIL import Image
from torch.utils.data import Dataset


class VinBigDataset(Dataset):
    def __init__(self, csv_file, root_dir, transform=None):
        self.data = pd.read_csv(csv_file)
        self.root_dir = root_dir
        self.transform = transform
        self.label_cols = [c for c in self.data.columns if c != 'image_id']

    def __len__(self):
        return len(self.data)

    def __getitem__(self, idx):
        label = torch.tensor(
            self.data.iloc[idx][self.label_cols].values.astype('float32')
        )

        image_id = self.data.iloc[idx]['image_id']
        image_path = os.path.join(self.root_dir, f"{image_id}.png")

        image = Image.open(image_path).convert('L')

        if self.transform:
            image = self.transform(image)

        image = np.array(image, dtype=np.float32)
        image = (image / 255.0) * 2048.0 - 1024.0 
        image = np.expand_dims(image, axis=0)     
        image = torch.from_numpy(image)

        return image, label
