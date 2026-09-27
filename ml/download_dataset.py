from huggingface_hub import hf_hub_download
import pandas as pd

def main():
    print("Downloading HC3 parquet file...")
    local_path = hf_hub_download(
        repo_id="Hello-SimpleAI/HC3",
        filename="all/train/0000.parquet",
        repo_type="dataset",
        revision="refs/convert/parquet",
    )
    print(f"Downloaded to: {local_path}")

    df_raw = pd.read_parquet(local_path)
    print(f"Raw rows: {len(df_raw)}")
    print(df_raw.columns.tolist())

    rows = []
    for _, item in df_raw.iterrows():
        for human_answer in item["human_answers"]:
            if human_answer and len(human_answer.strip()) > 50:
                rows.append({"text": human_answer.strip(), "label": "human"})

        for ai_answer in item["chatgpt_answers"]:
            if ai_answer and len(ai_answer.strip()) > 50:
                rows.append({"text": ai_answer.strip(), "label": "ai"})

    df = pd.DataFrame(rows)
    print(f"Total samples: {len(df)}")
    print(df["label"].value_counts())

    df.to_csv("data/hc3_raw.csv", index=False)
    print("Saved to data/hc3_raw.csv")

if __name__ == "__main__":
    main()
