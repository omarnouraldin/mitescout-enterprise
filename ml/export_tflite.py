"""
Converts the trained Keras model to TFLite for mobile deployment.
Run after train.py completes.

Usage:
  python export_tflite.py
"""

import tensorflow as tf
import os

MODEL_PATH = './model/mitescout_model.keras'
OUTPUT_PATH = './model/mitescout.tflite'

print(f'Loading model from {MODEL_PATH}…')
model = tf.keras.models.load_model(MODEL_PATH)

# Convert to TFLite with INT8 quantization for faster mobile inference
converter = tf.lite.TFLiteConverter.from_keras_model(model)
converter.optimizations = [tf.lite.Optimize.DEFAULT]
tflite_model = converter.convert()

os.makedirs('./model', exist_ok=True)
with open(OUTPUT_PATH, 'wb') as f:
    f.write(tflite_model)

size_mb = os.path.getsize(OUTPUT_PATH) / (1024 * 1024)
print(f'✅ TFLite model saved: {OUTPUT_PATH} ({size_mb:.1f} MB)')
print('Next: copy mitescout.tflite to mobile/assets/model/')
print('Then update mobile/src/services/classifier.js to use real inference.')
