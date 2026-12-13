# ACNE04
# FFHQ-Wrinkle:
# CelebAMask-HQ / LaPa
# Roboflow Universe
# Please cite our paper: @InProceedings{10.1007/978-3-031-72086-4_7, author="Gazeau, Lea and Nguyen, Hang and Nguyen, Zung and Le

import random
import shutil
from collections import defaultdict
from pathlib import Path
from typing import Literal

import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from pydantic import BaseModel
from ultralytics import YOLO


class AcneAnnotations(BaseModel):
    id: int
    image_id: int
    coordinates: tuple[int, int]
    radius: int


class AcneImage(BaseModel):
    id: int
    file_name: str
    height: int
    width: int


class AcneMetadata(BaseModel):
    images: list[AcneImage]
    annotations: list[AcneAnnotations]
    info: dict


Split = Literal["train", "test"]

DATA_DIR = Path(__file__).resolve().parent / "vision_models_data"
ACNE_ANNOTATIONS_PATH = DATA_DIR / "Acne04-v2_annotations.json"
ACNE_DATASET = DATA_DIR / "Acne" / "JPEGImages"
SAVE_IMAGE_PATH = DATA_DIR / "yolo"
BEST_WEIGHTS = DATA_DIR / "runs" / "acne" / "weights" / "best.pt"

TEST_FRACTION = 0.2
SEED = 42


def save_details_txt_file(
    filename: str,
    label: Split,
    size: tuple[int, int],
    acne_marks: list[tuple[int, int, int]],
) -> None:
    class_acne = 0
    new_filename = Path(filename).with_suffix(".txt").name

    w, h = size
    with open(SAVE_IMAGE_PATH / "labels" / label / new_filename, "w") as file:
        for x, y, radius in acne_marks:
            file.write(
                f"{class_acne} {x / w} {y / h} {2 * radius / w} {2 * radius / h}\n"
            )


def prep_for_yolo() -> None:
    metadata = AcneMetadata.model_validate_json(
        ACNE_ANNOTATIONS_PATH.read_text(encoding="utf-8")
    )

    img_by_name = {i.file_name: i for i in metadata.images}
    marks_by_image_id: dict[int, list[tuple[int, int, int]]] = defaultdict(list)
    for a in metadata.annotations:
        x, y = a.coordinates
        marks_by_image_id[a.image_id].append((x, y, a.radius))

    shutil.rmtree(SAVE_IMAGE_PATH, ignore_errors=True)
    for folder in ("images", "labels"):
        for split in ("train", "test"):
            (SAVE_IMAGE_PATH / folder / split).mkdir(parents=True, exist_ok=True)

    random.seed(SEED)
    counts = {"train": 0, "test": 0}

    for record in sorted(ACNE_DATASET.iterdir()):
        if not record.is_file() or record.name not in img_by_name:
            continue

        image = img_by_name[record.name]
        label: Split = "test" if random.random() < TEST_FRACTION else "train"

        shutil.copy2(record, SAVE_IMAGE_PATH / "images" / label / record.name)
        save_details_txt_file(
            record.name,
            label=label,
            size=(image.width, image.height),
            acne_marks=marks_by_image_id[image.id],
        )
        counts[label] += 1

    print(f"train: {counts['train']}, test: {counts['test']}")


def read_label_boxes(
    label_path: Path, w: int, h: int
) -> list[tuple[float, float, float, float]]:
    boxes = []
    for line in label_path.read_text().splitlines():
        _, cx, cy, bw, bh = map(float, line.split())
        boxes.append(((cx - bw / 2) * w, (cy - bh / 2) * h, bw * w, bh * h))
    return boxes


def draw_boxes(
    ax, image, boxes: list[tuple[float, float, float, float]], title: str
) -> None:
    ax.imshow(image)
    for x, y, bw, bh in boxes:
        ax.add_patch(
            Rectangle((x, y), bw, bh, fill=False, edgecolor="yellow", linewidth=1.5)
        )
    ax.set_title(title)
    ax.axis("off")


def plot_predictions(model: YOLO, count: int = 4, conf: float = 0.25) -> None:
    images = sorted((SAVE_IMAGE_PATH / "images" / "test").iterdir())[:count]
    fig, axes = plt.subplots(
        len(images), 2, figsize=(12, 6 * len(images)), squeeze=False
    )

    for row, image_path in zip(axes, images):
        image = plt.imread(image_path)
        h, w = image.shape[:2]

        label_path = (
            SAVE_IMAGE_PATH / "labels" / "test" / image_path.with_suffix(".txt").name
        )
        truth = read_label_boxes(label_path, w, h)

        result = model.predict(
            str(image_path), imgsz=1024, conf=conf, device="mps", verbose=False
        )[0]
        predicted = [
            (x1, y1, x2 - x1, y2 - y1) for x1, y1, x2, y2 in result.boxes.xyxy.tolist()
        ]

        draw_boxes(row[0], image, truth, f"{image_path.name}: labels ({len(truth)})")
        draw_boxes(row[1], image, predicted, f"YOLO ({len(predicted)})")

    plt.tight_layout()
    plt.show()


if __name__ == "__main__":
    if not BEST_WEIGHTS.exists():
        prep_for_yolo()
        YOLO("yolo11n.pt").train(
            data=str(DATA_DIR / "acne.yaml"),
            imgsz=1024,
            epochs=100,
            batch=4,
            workers=2,
            device="mps",
            project=str(DATA_DIR / "runs"),
            name="acne",
            exist_ok=True,
        )

    plot_predictions(YOLO(str(BEST_WEIGHTS)))
