---
dataset_info:
  features:
  - name: eval_name
    dtype: string
  - name: Precision
    dtype: string
  - name: Type
    dtype: string
  - name: T
    dtype: string
  - name: Weight type
    dtype: string
  - name: Architecture
    dtype: string
  - name: Model
    dtype: string
  - name: fullname
    dtype: string
  - name: Model sha
    dtype: string
  - name: Average ⬆️
    dtype: float64
  - name: Hub License
    dtype: string
  - name: Hub ❤️
    dtype: int64
  - name: '#Params (B)'
    dtype: int64
  - name: Available on the hub
    dtype: bool
  - name: Merged
    dtype: bool
  - name: MoE
    dtype: bool
  - name: Flagged
    dtype: bool
  - name: date
    dtype: string
  - name: Chat Template
    dtype: bool
  - name: ARC
    dtype: float64
  - name: HellaSwag
    dtype: float64
  - name: MMLU
    dtype: float64
  - name: TruthfulQA
    dtype: float64
  - name: Winogrande
    dtype: float64
  - name: GSM8K
    dtype: float64
  - name: Maintainers Choice
    dtype: bool
  splits:
  - name: train
    num_bytes: 5547348
    num_examples: 7260
  download_size: 0
  dataset_size: 5547348
configs:
- config_name: default
  data_files:
  - split: train
    path: data/train-*
---
