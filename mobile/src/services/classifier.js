/**
 * Placeholder classifier — simulates on-device TFLite inference.
 * Replace this module with real TFLite inference once the model is trained.
 *
 * Returns: { label: 'none'|'low'|'high'|'unclear', confidence: 0–1, processingMs: number }
 */
export async function classifyImage(imageUri) {
  // Simulate 300–900ms processing time
  const start = Date.now();
  await new Promise((r) => setTimeout(r, 300 + Math.random() * 600));

  // TODO: Replace with actual TFLite inference:
  // import * as tf from '@tensorflow/tfjs';
  // import { bundleResourceIO } from '@tensorflow/tfjs-react-native';
  // const modelJson = require('../../assets/model/model.json');
  // const modelWeights = require('../../assets/model/weights.bin');
  // const model = await tf.loadLayersModel(bundleResourceIO(modelJson, modelWeights));
  // ... preprocess image, run inference, return result

  // Placeholder: return a weighted-random result
  const rand = Math.random();
  let label, confidence;
  if (rand < 0.35) { label = 'none'; confidence = 0.72 + Math.random() * 0.25; }
  else if (rand < 0.60) { label = 'low'; confidence = 0.65 + Math.random() * 0.28; }
  else if (rand < 0.85) { label = 'high'; confidence = 0.70 + Math.random() * 0.25; }
  else { label = 'unclear'; confidence = 0.40 + Math.random() * 0.20; }

  return { label, confidence, processingMs: Date.now() - start };
}
