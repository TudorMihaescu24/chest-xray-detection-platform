import torch
from detectron2 import model_zoo
from detectron2.config import get_cfg
from detectron2.engine import DefaultPredictor

from wbf import fuse_detections


class PredictResnet:
    def __init__(self, zoo_config, weights_path):
        cfg = get_cfg()
        cfg.merge_from_file(model_zoo.get_config_file(zoo_config))
        cfg.MODEL.WEIGHTS = weights_path
        cfg.MODEL.ROI_HEADS.NUM_CLASSES = 8
        cfg.MODEL.ROI_HEADS.SCORE_THRESH_TEST = 0.05
        cfg.MODEL.ANCHOR_GENERATOR.SIZES = [[8, 16, 32, 64, 128, 256]]
        cfg.MODEL.DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
        self.predictor = DefaultPredictor(cfg)

    def predict(self, img):
        img_bgr = img[:, :, ::-1]
        h, w = img_bgr.shape[:2]

        outputs = self.predictor(img_bgr)
        instances = outputs["instances"].to("cpu")

        if len(instances) == 0:
            return []

        boxes = instances.pred_boxes.tensor.numpy().tolist()
        scores = instances.scores.numpy().tolist()
        class_ids = instances.pred_classes.numpy().astype(int).tolist()

        return fuse_detections(boxes, scores, class_ids, w, h, iou_thr=0.5)
