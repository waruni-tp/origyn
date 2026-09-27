import pandas as pd
import spacy
from feature_extraction import (
    extract_basic_stats,
    extract_vocabulary_features,
    extract_readability_features,
    extract_style_features,
    get_embeddings_batch,
)

nlp = spacy.load("en_core_web_sm", disable=["ner", "lemmatizer"])


def main():
    print("Loading essays dataset...")
    df = pd.read_csv("data/essays_raw.csv")
    print(f"Working with {len(df)} samples")

    texts = df["text"].tolist()

    print("Running spaCy pipeline in batches...")
    docs = list(nlp.pipe(texts, batch_size=50))

    print("Extracting engineered features per document...")
    feature_rows = []
    for text, doc in zip(texts, docs):
        features = {}
        features.update(extract_basic_stats(text, doc))
        features.update(extract_vocabulary_features(doc))
        features.update(extract_readability_features(text))
        features.update(extract_style_features(text, doc))
        feature_rows.append(features)

    features_df = pd.DataFrame(feature_rows)

    print("Generating embeddings in batches...")
    embeddings = get_embeddings_batch(texts)
    embedding_df = pd.DataFrame(embeddings, columns=[f"embedding_{i}" for i in range(embeddings.shape[1])])

    final_df = pd.concat([features_df, embedding_df], axis=1)
    final_df["label"] = df["label"].values

    print(f"\nFinal feature dataset shape: {final_df.shape}")
    final_df.to_csv("data/essays_features.csv", index=False)
    print("Saved to data/essays_features.csv")


if __name__ == "__main__":
    main()