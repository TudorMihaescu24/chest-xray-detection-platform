import numpy as np


def iou(box_a, box_b):
    ax1, ay1, ax2, ay2 = box_a
    bx1, by1, bx2, by2 = box_b

    inter_w = max(0.0, min(ax2, bx2) - max(ax1, bx1))
    inter_h = max(0.0, min(ay2, by2) - max(ay1, by1))
    inter = inter_w * inter_h
    if inter <= 0.0:
        return 0.0

    area_a = max(0.0, ax2 - ax1) * max(0.0, ay2 - ay1)
    area_b = max(0.0, bx2 - bx1) * max(0.0, by2 - by1)
    union = area_a + area_b - inter
    if union <= 0.0:
        return 0.0

    return inter / union


def weighted_box(members):
    total = sum(score for _, score in members)
    if total <= 0.0:
        return np.mean([box for box, _ in members], axis=0).tolist()

    acc = np.zeros(4, dtype=float)
    for box, score in members:
        acc += np.asarray(box, dtype=float) * score
    return (acc / total).tolist()


def fuse_detections(boxes_xyxy, scores, class_ids, width, height, iou_thr=0.5):
    if not boxes_xyxy:
        return []

    order = np.argsort(scores)[::-1]

    clusters = []
    for idx in order:
        box = [float(c) for c in boxes_xyxy[idx]]
        score = float(scores[idx])
        label = int(class_ids[idx])

        best_pos, best_iou = -1, iou_thr
        for pos, cluster in enumerate(clusters):
            if cluster["label"] != label:
                continue
            overlap = iou(cluster["box"], box)
            if overlap > best_iou:
                best_pos, best_iou = pos, overlap

        if best_pos == -1:
            clusters.append({"label": label, "members": [(box, score)], "box": box})
        else:
            clusters[best_pos]["members"].append((box, score))
            clusters[best_pos]["box"] = weighted_box(clusters[best_pos]["members"])

    detections = []
    for cluster in clusters:
        x1, y1, x2, y2 = cluster["box"]
        conf = float(np.mean([s for _, s in cluster["members"]]))
        detections.append({
            "class_id": cluster["label"],
            "confidence": round(conf * 100, 2),
            "x_center": round((x1 + x2) / 2 / width, 4),
            "y_center": round((y1 + y2) / 2 / height, 4),
            "width": round((x2 - x1) / width, 4),
            "height": round((y2 - y1) / height, 4),
        })

    detections.sort(key=lambda d: d["confidence"], reverse=True)
    return detections
