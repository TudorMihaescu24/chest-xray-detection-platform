from ultralytics import YOLO

from wbf import fuse_detections


class PredictDetection:
    def __init__(self, weights_path):
        self.model = YOLO(weights_path)

    def predict(self, img):
        results = self.model.predict(source=img, save=False, verbose=False, conf=0.05, iou=0.9)
        result = results[0]

        if result.boxes is None or len(result.boxes) == 0:
            return []

        boxes = result.boxes.xyxyn.cpu().numpy().tolist()
        scores = result.boxes.conf.cpu().numpy().tolist()
        class_ids = result.boxes.cls.cpu().numpy().astype(int).tolist()

        return fuse_detections(boxes, scores, class_ids, width=1, height=1, iou_thr=0.5)
