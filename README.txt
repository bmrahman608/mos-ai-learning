MOS-AI Four-Page Learning Website
=================================

Files:
- index.html: redirects to intro.html
- intro.html: opening page titled "The MOS-AI Development Stages"
- basic.html: Stage 1, data acquisition and preprocessing
- intermediate.html: Stage 2–3, PCA/PLS-DA/feature extraction/ADASYN
- advanced.html: Stage 4–5, SVM/RF/HD-CNN/validation metrics
- style.css: shared design
- script.js: interaction, code tabs, quiz, and signal visualization

Course order:
1. Beginning page: The MOS-AI Development Stages
2. Basic page: Data Acquisition & Pre-processing
3. Intermediate page: Feature Engineering, Dimensionality Reduction, Dataset Preparation
4. Advanced page: Model Selection, Training, Validation, Metrics

How to use:
1. Unzip the folder.
2. Open index.html or intro.html in a browser.
3. Use the sidebar or Previous/Next buttons to move through the pages.

No server is required for local use.


Update:
- The beginning page tags are now direct links.
- Clicking tags such as Raw Data Collection, PLS-DA, ADASYN, HD-CNN, F1-Score, or Confusion Matrix opens the allocated page and jumps to the matching section.


Update:
- Basic page roadmap cards are now clickable.
- In "Where AI starts in MOS technology", clicking Intermediate opens intermediate.html and clicking Advanced opens advanced.html.


Update:
- Five detailed Basic concept pages were added:
  - resistance.html
  - conductance.html
  - response-time.html
  - recovery.html
  - humidity-drift.html
- On the Basic page, the tags Resistance, Conductance, Response time, Recovery, and Humidity drift now open their own detailed pages.


Update:
- On the Basic page, the Time-series segmentation tags are now direct links:
  - Baseline window -> #baseline-window
  - Exposure window -> #exposure-window
  - Recovery window -> #recovery-window
- A new detailed segmentation guide section was added to the Basic page.


Update:
- Replaced the old Practice Code sections with:
  1. Example section: guided code templates.
  2. Coding Practice section: browser-based textarea and rule-based code checker.
- The checker does not execute Python. It checks whether required code components are present.
- Added challenges for:
  - Basic: baseline correction, time-series segmentation
  - Intermediate: PCA, PLS-DA, ADASYN pipeline
  - Advanced: HD-CNN, validation metrics


Update:
- The roadmap cards are now clickable on Basic, Intermediate, and Advanced pages.
- In the "Where AI starts..." / roadmap section, clicking Basic, Intermediate, or Advanced opens the corresponding page.


Update:
- Added ten Intermediate concept pages linked from intermediate.html:
  - pca-exploration.html
  - pca-cluster-map.html
  - pca-outlier-check.html
  - plsda-supervised.html
  - plsda-class-separation.html
  - plsda-optimization.html
  - feature-smax.html
  - feature-t90.html
  - feature-slope.html
  - feature-auc.html
- The Intermediate page tags under PCA, PLS-DA, and Feature extraction now open their own detailed pages.


Update:
- Added eleven Advanced Stage 4 concept pages linked from advanced.html:
  - svm-small-data.html
  - svm-feature-vectors.html
  - svm-clear-boundaries.html
  - rf-interpretable.html
  - rf-robust.html
  - rf-feature-ranking.html
  - hdcnn-time-series.html
  - hdcnn-sensor-array.html
  - hdcnn-real-time.html
  - hyperparameter-tuning-detail.html
  - early-stopping-detail.html
- The Advanced page Stage 4 tags and training cards now open their own detailed pages.


Update:
- Added five Advanced Stage 5 validation detail pages:
  - validation-stratified-kfold.html
  - metric-f1-score.html
  - metric-auc-roc.html
  - metric-confusion-matrix.html
  - metric-false-positives.html
- The Advanced page core metric cards F1, AUC, CM, and FP are now clickable.
- The Stratified K-Fold Cross-Validation card also links to its detailed validation page.


Update:
- Added a persistent course progress tracker to every page.
- Each page now shows:
  - Mark Lesson Complete
  - Lesson Completed ✓ status after marking
  - Reset Progress
  - Completed lesson count
- Progress is saved in the browser using localStorage.
- Total tracked lessons: 35


Update:
- Removed the "Page sections" block from the left sidebar.
- Course navigation and the Mark Lesson Complete progress system are preserved.
