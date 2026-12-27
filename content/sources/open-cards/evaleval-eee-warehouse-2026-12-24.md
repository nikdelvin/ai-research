---
license: cc-by-4.0
pretty_name: Eval Cards Backend
tags:
  - evaluation
  - benchmarks
  - model-evaluation
  - leaderboard
  - metadata
  - parquet
size_categories:
  - 100K<n<1M
---

# Eval Cards Backend

Evaluation results and metadata for [Eval Cards](https://huggingface.co/spaces/evaleval/general-eval-card), stored as Parquet tables and JSON summaries.

The [paper](https://arxiv.org/abs/2606.09809) and [launch article](https://huggingface.co/blog/evaleval/evaluation-cards-launch) describe the project and its reporting signals.

Use [`warehouse/latest/`](https://huggingface.co/datasets/evaleval/card_backend/tree/main/warehouse/latest) for current data. Root-level JSON files and `duckdb/v1/` are legacy outputs.

## Statistics

From the [29 October 2026 snapshot](https://huggingface.co/datasets/evaleval/card_backend/tree/b6b10a8fd0832833d0342e32553150b8b2477350/warehouse/latest):

| Measure | Count |
| --- | ---: |
| Model identities | 9,717 |
| Benchmark entries | 1,875 |
| Score rows after deduplication | 327,786 |
| Source configurations processed | 128 |
| Benchmark metadata cards loaded | 527 |

The pipeline groups model variants under shared identities. It counts each appearance of a benchmark in a source or suite separately, so the benchmark count includes repeated benchmarks.

Live counts and input versions are in [`manifest.json`](https://huggingface.co/datasets/evaleval/card_backend/resolve/main/warehouse/latest/manifest.json); processing details are in [`snapshot_meta.json`](https://huggingface.co/datasets/evaleval/card_backend/resolve/main/warehouse/latest/snapshot_meta.json).

## Read the data

```bash
pip install huggingface_hub duckdb
```

This example downloads the latest model summaries and lists the models with the widest benchmark coverage:

```python
import duckdb
from huggingface_hub import HfApi, hf_hub_download

repo = "evaleval/card_backend"
revision = HfApi().dataset_info(repo).sha
path = hf_hub_download(
    repo_id=repo,
    repo_type="dataset",
    revision=revision,
    filename="warehouse/latest/models_view.parquet",
)

con = duckdb.connect()
con.read_parquet(path).create_view("models")
for row in con.sql("""
    SELECT model_name, developer, benchmarks_count
    FROM models
    ORDER BY benchmarks_count DESC, model_name
    LIMIT 10
""").fetchall():
    print(row)
```

Save `revision` to reproduce a download, and use it for every file in the same analysis. Public files do not require a token.

## Main files

All paths below are under `warehouse/latest/`. See the [full file listing](https://huggingface.co/datasets/evaleval/card_backend/tree/main/warehouse/latest) for supporting tables and collection data.

| File | Use |
| --- | --- |
| `fact_results.parquet` | Individual score records with source identifiers, settings, uncertainty, and reporting signals |
| `eval_results_view.parquet` | Grouped results with score details, source links, and available instance-data links |
| `models_view.parquet` | Model summaries and benchmark coverage |
| `evals_view.parquet` | Evaluation summaries, metrics, and leaderboard rows |
| `merged_evals_view.parquet` | Benchmark summaries combining sources |
| `comparison_*.parquet` | Evaluation, metric, and score tables for comparisons |
| `hierarchy.json` | Benchmark families, suites, and slices |
| `headline.json` | Summaries of reporting signals across the dataset |

The reporting signals describe missing setup details, documentation completeness, reporting sources, and score differences across setups or sources. When comparing scores, check metric units, score direction, splits, and evaluation settings.

## Sources

The [backend pipeline](https://github.com/evaleval/eval_cards_backend_pipeline) combines:

- [Every Eval Ever](https://huggingface.co/datasets/evaleval/EEE_datastore): evaluation records and source references.
- [Entity registry](https://huggingface.co/datasets/evaleval/entity-registry-data): model, benchmark, organization, and metric identities.
- [Auto-benchmarkcards](https://huggingface.co/datasets/evaleval/auto-benchmarkcards): automatically generated benchmark documentation.

Exact input revisions are recorded in `manifest.json`. The pipeline is scheduled daily; individual inputs may remain pinned to earlier versions.

## How to cite

If you find this effort useful, please consider citing our paper and sharing our work on socials.

**REFERENCE**

Ghosh, A., Reuel, A., Chim, J., Kennedy, W. M., et al. (2026). Evaluation Cards: An Interpretive Layer for AI Evaluation Reporting. [arXiv:2606.09809](https://arxiv.org/abs/2606.09809).

**BIBTEX · EVALUATION CARDS**

```bibtex
@article{ghosh2026evaluationcards,
  title        = {Evaluation Cards: An Interpretive Layer for AI Evaluation Reporting},
  author       = {Ghosh, Avijit and Reuel, Anka and Chim, Jenny and Kennedy, Wm. Matthew and Yadav, Srishti and Mickel, Jennifer and Long, Yanan and Tran, Andrew and Kornilova, Anastassia and Stachura, Damian and Klyman, Kevin and Friedrich, Felix and Sania, Jeba and Lamparth, Max and Batzner, Jan and Mishra, Anoop and Habba, Eliya and Hao, Yixiong and Heath, Nathan and Rismani, Shalaleh and Gohar, Usman and Loehr, Andrea and Manheim, David and Dhar, Ruchira and Nelaturu, Sree Harsha and Sinha, Aarush and Choshen, Leshem and Sharma, Drishti and Khire, Ishan and Saha, Amit and Sahoo, Subramanyam and Hardy, Michael and Riegler, Michael Alexander and Manghnani, Kabir and Lin, Michelle and Jiang, Yanan and Huang, Yilin and Yehudai, Asaf and Ji, Jessica and Hofmann, Aris and Akhtar, Mubashara and Moniz, Nuno and Jernite, Yacine and Biderman, Stella and Talat, Zeerak and Koyejo, Sanmi and Kochenderfer, Mykel and Solaiman, Irene},
  journal      = {arXiv preprint arXiv:2606.09809},
  year         = {2026},
  url          = {https://arxiv.org/abs/2606.09809}
}
```

## License

This dataset is available under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). See [LICENSE.md](https://huggingface.co/datasets/evaleval/card_backend/blob/main/LICENSE.md) for the attribution notice and the scope of the license.

Report problems through [dataset discussions](https://huggingface.co/datasets/evaleval/card_backend/discussions) or the [backend issue tracker](https://github.com/evaleval/eval_cards_backend_pipeline/issues).
