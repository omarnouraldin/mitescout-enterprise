# MiteScout ML

Spider mite detection model — TensorFlow / TFLite pipeline.

## Status: Phase 1 (Placeholder)

The mobile app currently uses a **simulated classifier** (`mobile/src/services/classifier.js`).
Replace it with real TFLite inference once you have sufficient training data.

## Data Requirements

| Phase | Images Needed | Accuracy Target |
|-------|---------------|-----------------|
| Beta Pilot | 100+ (current) | Simulated |
| Commercial Launch | 2,000+ per class | ≥ 92% |

## Training Pipeline (Phase 2)

### 1. Collect & organize images
```
ml/data/
  none/      ← healthy leaf images
  low/       ← early infestation
  high/      ← severe infestation
```

### 2. Train
```bash
pip install tensorflow pillow
python train.py
```

### 3. Export to TFLite
```bash
python export_tflite.py
```
Output: `ml/model/mitescout.tflite`

### 4. Deploy to mobile
Copy `mitescout.tflite` to `mobile/assets/model/` and update `mobile/src/services/classifier.js`
to use `@tensorflow/tfjs-react-native` with `bundleResourceIO`.

## Active Learning Loop

Every "Unclear" scan flagged by scouts is saved to the biologist review queue.
Once labeled, these images are available at `GET /api/biologist/queue?status=labeled`
and can be downloaded and added to the training set.

This creates a data flywheel: every week of real usage improves the model.
