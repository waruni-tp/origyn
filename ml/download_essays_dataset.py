from datasets import load_dataset
import pandas as pd

TARGET_PER_CLASS = 3000
MIN_LENGTH = 200  # characters -- filter out short/junk snippets


def main():
    print("Streaming ai-text-detection-pile dataset (essay-focused)...")
    dataset = load_dataset("artem9k/ai-text-detection-pile", split="train", streaming=True)

    human_rows = []
    ai_rows = []

    for i, item in enumerate(dataset):
        text = (item["text"] or "").strip()
        if len(text) < MIN_LENGTH:
            continue

        if item["source"] == "human" and len(human_rows) < TARGET_PER_CLASS:
            human_rows.append({"text": text, "label": "human"})
        elif item["source"] != "human" and len(ai_rows) < TARGET_PER_CLASS:
            ai_rows.append({"text": text, "label": "ai"})

        if len(human_rows) >= TARGET_PER_CLASS and len(ai_rows) >= TARGET_PER_CLASS:
            break

        if i % 5000 == 0:
            print(f"Scanned {i} rows... human={len(human_rows)}, ai={len(ai_rows)}")

    df = pd.DataFrame(human_rows + ai_rows)
    print(f"\nTotal samples: {len(df)}")
    print(df["label"].value_counts())

    df.to_csv("data/essays_raw.csv", index=False)
    print("Saved to data/essays_raw.csv")


if __name__ == "__main__":
    main()