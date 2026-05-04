
document.addEventListener("DOMContentLoaded", () => {
  const driftRange = document.getElementById("driftRange");
  const responseRange = document.getElementById("responseRange");
  const signalPath = document.getElementById("signalPath");

  function drawSignal() {
    if (!driftRange || !responseRange || !signalPath) return;
    const drift = Number(driftRange.value);
    const response = Number(responseRange.value);
    const points = [];
    for (let i = 0; i <= 120; i++) {
      const x = 40 + i * 3.5;
      let y = 194 - (i / 120) * drift;
      if (i > 30 && i < 80) {
        y -= response * (1 - Math.exp(-(i - 30) / 12));
      }
      if (i >= 80) {
        y -= response * Math.exp(-(i - 80) / 15);
      }
      y += Math.sin(i / 5) * 2.5;
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    signalPath.setAttribute("d", "M " + points.join(" L "));
  }

  if (driftRange && responseRange) {
    driftRange.addEventListener("input", drawSignal);
    responseRange.addEventListener("input", drawSignal);
    drawSignal();
  }

  const snippets = {
    basic_cleaning: `# Stage 1: Basic preprocessing for MOS sensor data
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("mos_raw_signal.csv")

# Example columns: time, sensor_1, sensor_2, gas_label
baseline_window = df[df["time"] < 30]

for col in ["sensor_1", "sensor_2"]:
    r0 = baseline_window[col].mean()
    df[col + "_delta"] = (df[col] - r0) / r0

features = df[["sensor_1_delta", "sensor_2_delta"]]
features_scaled = StandardScaler().fit_transform(features)

print(features_scaled[:5])`,

    segmentation: `# Time-series segmentation example
# Convert one long curve into exposure windows for ML/deep learning

def segment_signal(signal, window_size=300, step=100):
    windows = []
    for start in range(0, len(signal) - window_size + 1, step):
        end = start + window_size
        windows.append(signal[start:end])
    return np.array(windows)

# Example: each window can become one input sample
windows = segment_signal(df["sensor_1_delta"].values, window_size=300, step=100)
print("Window shape:", windows.shape)`,

    pca: `# PCA: visualize whether gas classes naturally cluster
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

df = pd.read_csv("mos_features.csv")
X = df.drop(columns=["gas"])
y = df["gas"]

X_scaled = StandardScaler().fit_transform(X)

pca = PCA(n_components=2)
X_pca = pca.fit_transform(X_scaled)

print("Explained variance:", pca.explained_variance_ratio_)
print("PCA score shape:", X_pca.shape)`,

    plsda: `# PLS-DA: supervised dimensionality reduction for class separation
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelBinarizer
from sklearn.cross_decomposition import PLSRegression
from sklearn.metrics import classification_report

df = pd.read_csv("mos_features.csv")
X = df.drop(columns=["gas"])
y = df["gas"]

classes = sorted(y.unique())
Y = LabelBinarizer().fit_transform(y)
X_scaled = StandardScaler().fit_transform(X)

pls = PLSRegression(n_components=2)
pls.fit(X_scaled, Y)

Y_pred = pls.predict(X_scaled)
y_pred = [classes[i] for i in np.argmax(Y_pred, axis=1)]

print(classification_report(y, y_pred))`,

    adasyn: `# Leakage-safe ADASYN + SVM pipeline
# pip install imbalanced-learn
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.model_selection import StratifiedKFold, cross_val_score
from imblearn.over_sampling import ADASYN
from imblearn.pipeline import Pipeline

df = pd.read_csv("mos_features.csv")
X = df.drop(columns=["gas"])
y = df["gas"]

pipe = Pipeline([
    ("scale", StandardScaler()),
    ("adasyn", ADASYN(random_state=42)),
    ("svm", SVC(kernel="rbf", C=10, gamma="scale", probability=True))
])

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = cross_val_score(pipe, X, y, cv=cv, scoring="f1_macro")

print(scores)
print("Average macro-F1:", scores.mean())`,

    hdcnn: `# Simplified HD-CNN style model for MOS time-series classification
import tensorflow as tf
from tensorflow.keras import layers, models

# X shape: samples × time_steps × sensors
n_time_steps = 300
n_sensors = 4
n_classes = 5

inputs = layers.Input(shape=(n_time_steps, n_sensors))

x = layers.Conv1D(32, kernel_size=5, activation="relu", padding="same")(inputs)
x = layers.BatchNormalization()(x)
x = layers.MaxPooling1D(pool_size=2)(x)

x = layers.Conv1D(64, kernel_size=7, activation="relu", padding="same")(x)
x = layers.BatchNormalization()(x)
x = layers.MaxPooling1D(pool_size=2)(x)

x = layers.GlobalAveragePooling1D()(x)
x = layers.Dense(64, activation="relu")(x)
x = layers.Dropout(0.3)(x)
outputs = layers.Dense(n_classes, activation="softmax")(x)

model = models.Model(inputs, outputs)
model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

early_stop = tf.keras.callbacks.EarlyStopping(
    monitor="val_loss",
    patience=10,
    restore_best_weights=True
)

model.summary()`,

    validation: `# Stratified K-fold validation and metrics
import pandas as pd
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score
from sklearn.preprocessing import label_binarize

# y_test: true gas labels
# y_pred: predicted labels
# y_prob: predicted class probabilities

print(classification_report(y_test, y_pred))
print(confusion_matrix(y_test, y_pred))

classes = sorted(set(y_test))
y_test_bin = label_binarize(y_test, classes=classes)

auc = roc_auc_score(
    y_test_bin,
    y_prob,
    average="macro",
    multi_class="ovr"
)

print("Macro AUC-ROC:", auc)`
  };

  const codeBlock = document.getElementById("codeBlock");
  const tabButtons = document.querySelectorAll(".tab-btn");

  function setCode(tab) {
    if (!codeBlock || !snippets[tab]) return;
    codeBlock.textContent = snippets[tab];
    tabButtons.forEach(btn => btn.classList.toggle("active", btn.dataset.tab === tab));
  }

  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => setCode(btn.dataset.tab));
  });

  const firstTab = document.querySelector(".tab-btn");
  if (firstTab) setCode(firstTab.dataset.tab);

  document.querySelectorAll(".option").forEach(button => {
    button.addEventListener("click", () => {
      const parent = button.closest(".quiz-options");
      parent.querySelectorAll(".option").forEach(opt => opt.classList.remove("correct", "wrong"));
      if (button.dataset.correct === "true") {
        button.classList.add("correct");
      } else {
        button.classList.add("wrong");
      }
    });
  });
});



// Rule-based coding practice checker
document.addEventListener("DOMContentLoaded", () => {
  const challengeSelect = document.getElementById("challengeSelect");
  const codeEditor = document.getElementById("codeEditor");
  const resultBox = document.getElementById("checkerResult");
  const checkBtn = document.getElementById("checkCodeBtn");
  const hintBtn = document.getElementById("loadHintBtn");
  const clearBtn = document.getElementById("clearCodeBtn");

  if (!challengeSelect || !codeEditor || !resultBox || !checkBtn) return;

  const challenges = {
    basic_baseline: {
      title: "Baseline correction challenge",
      starter: `import pandas as pd
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("mos_raw_signal.csv")

# 1. Select a baseline region
# 2. Calculate r0
# 3. Calculate normalized response
# 4. Apply StandardScaler
`,
      checks: [
        { label: "Imports pandas", test: c => /import\s+pandas\s+as\s+pd/.test(c) },
        { label: "Uses StandardScaler", test: c => /StandardScaler\s*\(/.test(c) },
        { label: "Calculates a baseline or r0", test: c => /(baseline|r0|R0)\s*=/.test(c) },
        { label: "Uses mean() for baseline estimation", test: c => /\.mean\s*\(/.test(c) },
        { label: "Calculates normalized response using division by r0/R0", test: c => /\/\s*(r0|R0)/.test(c) },
        { label: "Uses fit_transform for scaling", test: c => /\.fit_transform\s*\(/.test(c) }
      ]
    },
    basic_segmentation: {
      title: "Time-series segmentation challenge",
      starter: `import numpy as np

def segment_signal(signal, window_size=300, step=100):
    windows = []
    # Write a loop that cuts the signal into windows
    return np.array(windows)
`,
      checks: [
        { label: "Defines a segmentation function", test: c => /def\s+segment_signal\s*\(/.test(c) },
        { label: "Uses window_size", test: c => /window_size/.test(c) },
        { label: "Uses step", test: c => /step/.test(c) },
        { label: "Uses a for loop with range()", test: c => /for\s+.+\s+in\s+range\s*\(/.test(c) },
        { label: "Appends windows to a list", test: c => /\.append\s*\(/.test(c) },
        { label: "Returns np.array()", test: c => /return\s+np\.array\s*\(/.test(c) }
      ]
    },
    intermediate_pca: {
      title: "PCA challenge",
      starter: `import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

df = pd.read_csv("mos_features.csv")

# Prepare X and y
# Scale X
# Apply PCA with 2 components
`,
      checks: [
        { label: "Imports PCA", test: c => /from\s+sklearn\.decomposition\s+import\s+PCA/.test(c) },
        { label: "Uses StandardScaler", test: c => /StandardScaler\s*\(/.test(c) },
        { label: "Separates X from gas label", test: c => /drop\s*\(\s*columns\s*=\s*\[?["']gas["']/.test(c) },
        { label: "Creates PCA with n_components=2", test: c => /PCA\s*\(\s*n_components\s*=\s*2/.test(c) },
        { label: "Uses fit_transform", test: c => /\.fit_transform\s*\(/.test(c) },
        { label: "Checks explained variance", test: c => /explained_variance_ratio_/.test(c) }
      ]
    },
    intermediate_plsda: {
      title: "PLS-DA challenge",
      starter: `import numpy as np
from sklearn.cross_decomposition import PLSRegression
from sklearn.preprocessing import LabelBinarizer, StandardScaler

# Encode y
# Scale X
# Fit PLSRegression
# Convert predicted scores to class labels
`,
      checks: [
        { label: "Imports PLSRegression", test: c => /PLSRegression/.test(c) },
        { label: "Uses LabelBinarizer or label encoding", test: c => /(LabelBinarizer|LabelEncoder|label_binarize)/.test(c) },
        { label: "Uses StandardScaler", test: c => /StandardScaler\s*\(/.test(c) },
        { label: "Sets n_components", test: c => /n_components\s*=/.test(c) },
        { label: "Fits the PLS model", test: c => /\.fit\s*\(/.test(c) },
        { label: "Uses argmax or decision conversion", test: c => /(argmax|np\.argmax)/.test(c) }
      ]
    },
    intermediate_adasyn: {
      title: "ADASYN pipeline challenge",
      starter: `from imblearn.pipeline import Pipeline
from imblearn.over_sampling import ADASYN
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.model_selection import StratifiedKFold, cross_val_score

# Build a pipeline:
# StandardScaler -> ADASYN -> SVC
# Validate with StratifiedKFold
`,
      checks: [
        { label: "Imports or uses Pipeline", test: c => /Pipeline\s*\(/.test(c) },
        { label: "Uses ADASYN", test: c => /ADASYN\s*\(/.test(c) },
        { label: "Uses StandardScaler before sampling/modeling", test: c => /StandardScaler\s*\(/.test(c) },
        { label: "Uses a classifier such as SVC or RandomForest", test: c => /(SVC\s*\(|RandomForestClassifier\s*\()/.test(c) },
        { label: "Uses StratifiedKFold", test: c => /StratifiedKFold\s*\(/.test(c) },
        { label: "Uses cross-validation scoring", test: c => /(cross_val_score|cross_validate)/.test(c) }
      ]
    },
    advanced_hdcnn: {
      title: "HD-CNN challenge",
      starter: `import tensorflow as tf
from tensorflow.keras import layers, models

inputs = layers.Input(shape=(300, 4))

# Add Conv1D, BatchNormalization, pooling
# Add dense output layer with softmax
# Compile the model
# Add EarlyStopping
`,
      checks: [
        { label: "Uses TensorFlow/Keras", test: c => /(tensorflow|keras)/.test(c) },
        { label: "Defines an Input layer", test: c => /Input\s*\(\s*shape\s*=/.test(c) },
        { label: "Uses Conv1D", test: c => /Conv1D\s*\(/.test(c) },
        { label: "Uses pooling or GlobalAveragePooling1D", test: c => /(MaxPooling1D|GlobalAveragePooling1D)/.test(c) },
        { label: "Uses Dense output with softmax", test: c => /Dense\s*\(.+activation\s*=\s*["']softmax["']/.test(c) },
        { label: "Compiles the model", test: c => /\.compile\s*\(/.test(c) },
        { label: "Includes EarlyStopping", test: c => /EarlyStopping\s*\(/.test(c) }
      ]
    },
    advanced_validation: {
      title: "Validation metrics challenge",
      starter: `from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score
from sklearn.preprocessing import label_binarize

# Print classification report
# Print confusion matrix
# Calculate AUC-ROC
`,
      checks: [
        { label: "Uses classification_report", test: c => /classification_report\s*\(/.test(c) },
        { label: "Uses confusion_matrix", test: c => /confusion_matrix\s*\(/.test(c) },
        { label: "Uses roc_auc_score", test: c => /roc_auc_score\s*\(/.test(c) },
        { label: "Binarizes labels for multi-class AUC", test: c => /(label_binarize|LabelBinarizer)/.test(c) },
        { label: "Uses predicted probabilities y_prob/proba", test: c => /(y_prob|predict_proba|proba)/.test(c) },
        { label: "Specifies macro or weighted averaging", test: c => /(average\s*=\s*["']macro["']|average\s*=\s*["']weighted["'])/.test(c) }
      ]
    }
  };

  function loadStarter() {
    const challenge = challenges[challengeSelect.value];
    if (!challenge) return;
    codeEditor.value = challenge.starter;
    resultBox.className = "result-box";
    resultBox.innerHTML = `Starter code loaded for <strong>${challenge.title}</strong>. Complete it and press <strong>Check my code</strong>.`;
  }

  function checkCode() {
    const challenge = challenges[challengeSelect.value];
    const code = codeEditor.value;
    if (!challenge) return;

    const results = challenge.checks.map(item => ({
      label: item.label,
      pass: item.test(code)
    }));

    const passed = results.filter(r => r.pass).length;
    const total = results.length;
    const isPass = passed === total;

    resultBox.className = "result-box " + (isPass ? "pass" : "fail");

    const list = results.map(r => {
      const cls = r.pass ? "check-pass" : "check-fail";
      const symbol = r.pass ? "✓" : "✗";
      return `<li class="${cls}">${symbol} ${r.label}</li>`;
    }).join("");

    const summary = isPass
      ? `<strong>Great job.</strong> Your code contains all required components for this challenge.`
      : `<strong>Almost there.</strong> ${passed}/${total} required components were detected. Check the missing items below.`;

    resultBox.innerHTML = `
      <p>${summary}</p>
      <ul class="check-list">${list}</ul>
      <div class="note">
        <strong>Reminder:</strong> This checker validates structure and key logic only. Run the code in Python/Jupyter to confirm real execution.
      </div>
    `;
  }

  challengeSelect.addEventListener("change", loadStarter);
  checkBtn.addEventListener("click", checkCode);
  if (hintBtn) hintBtn.addEventListener("click", loadStarter);
  if (clearBtn) clearBtn.addEventListener("click", () => {
    codeEditor.value = "";
    resultBox.className = "result-box";
    resultBox.innerHTML = "Code cleared. Write your answer or load a starter hint.";
  });

  loadStarter();
});



// Persistent course progress tracker
document.addEventListener("DOMContentLoaded", () => {
  const lessonPages = [
  "advanced.html",
  "basic.html",
  "conductance.html",
  "early-stopping-detail.html",
  "feature-auc.html",
  "feature-slope.html",
  "feature-smax.html",
  "feature-t90.html",
  "hdcnn-real-time.html",
  "hdcnn-sensor-array.html",
  "hdcnn-time-series.html",
  "humidity-drift.html",
  "hyperparameter-tuning-detail.html",
  "intermediate.html",
  "intro.html",
  "metric-auc-roc.html",
  "metric-confusion-matrix.html",
  "metric-f1-score.html",
  "metric-false-positives.html",
  "pca-cluster-map.html",
  "pca-exploration.html",
  "pca-outlier-check.html",
  "plsda-class-separation.html",
  "plsda-optimization.html",
  "plsda-supervised.html",
  "recovery.html",
  "resistance.html",
  "response-time.html",
  "rf-feature-ranking.html",
  "rf-interpretable.html",
  "rf-robust.html",
  "svm-clear-boundaries.html",
  "svm-feature-vectors.html",
  "svm-small-data.html",
  "validation-stratified-kfold.html"
];
  const storageKey = "mosAiCompletedLessons_v1";

  const currentFile = (window.location.pathname.split("/").pop() || "intro.html");
  const normalizedCurrent = currentFile === "" || currentFile === "index.html" ? "intro.html" : currentFile;
  const progressBoxes = document.querySelectorAll(".progress-box");

  if (!progressBoxes.length) return;

  function getCompleted() {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || [];
    } catch (e) {
      return [];
    }
  }

  function setCompleted(pages) {
    const uniquePages = [...new Set(pages)].filter(page => lessonPages.includes(page));
    localStorage.setItem(storageKey, JSON.stringify(uniquePages));
    return uniquePages;
  }

  function showFlash(message) {
    let flash = document.querySelector(".lesson-complete-flash");
    if (!flash) {
      flash = document.createElement("div");
      flash.className = "lesson-complete-flash";
      document.body.appendChild(flash);
    }
    flash.textContent = message;
    flash.classList.add("show");
    setTimeout(() => flash.classList.remove("show"), 1800);
  }

  function updateProgressUI() {
    const completed = getCompleted();
    const completedCount = completed.length;
    const total = lessonPages.length;
    const percent = total ? Math.round((completedCount / total) * 100) : 0;
    const isCurrentCompleted = completed.includes(normalizedCurrent);

    document.querySelectorAll(".progress-fill").forEach(fill => {
      fill.style.width = percent + "%";
    });

    progressBoxes.forEach(box => {
      const p = box.querySelector("p");
      if (p) p.textContent = `${percent}% completed`;

      const mini = box.querySelector(".progress-mini");
      if (mini) mini.textContent = `${completedCount} / ${total} lessons completed`;

      const button = box.querySelector(".progress-complete-btn");
      if (button) {
        button.textContent = isCurrentCompleted ? "Lesson Completed ✓" : "Mark Lesson Complete";
        button.classList.toggle("completed", isCurrentCompleted);
        button.setAttribute("aria-pressed", isCurrentCompleted ? "true" : "false");
      }
    });
  }

  progressBoxes.forEach(box => {
    if (!box.querySelector(".progress-actions")) {
      const actions = document.createElement("div");
      actions.className = "progress-actions";

      const completeBtn = document.createElement("button");
      completeBtn.type = "button";
      completeBtn.className = "progress-complete-btn";
      completeBtn.textContent = "Mark Lesson Complete";

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "progress-reset-btn";
      resetBtn.textContent = "Reset Progress";

      const mini = document.createElement("div");
      mini.className = "progress-mini";

      actions.appendChild(completeBtn);
      actions.appendChild(resetBtn);
      actions.appendChild(mini);
      box.appendChild(actions);

      completeBtn.addEventListener("click", () => {
        const completed = getCompleted();
        if (!completed.includes(normalizedCurrent) && lessonPages.includes(normalizedCurrent)) {
          setCompleted([...completed, normalizedCurrent]);
          showFlash("Lesson marked complete.");
        } else {
          showFlash("This lesson is already complete.");
        }
        updateProgressUI();
      });

      resetBtn.addEventListener("click", () => {
        const confirmed = confirm("Reset all course progress?");
        if (!confirmed) return;
        localStorage.removeItem(storageKey);
        showFlash("Course progress reset.");
        updateProgressUI();
      });
    }
  });

  updateProgressUI();
});
