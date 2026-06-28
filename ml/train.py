"""
MiteScout — Spider Mite Classifier Training Script
Phase 2: Run this once you have 2,000+ labeled images.

Directory structure expected:
  ml/data/none/    ← healthy leaves
  ml/data/low/     ← early spider mite signs
  ml/data/high/    ← severe infestation

Usage:
  pip install tensorflow pillow
  python train.py
"""

import os
import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.preprocessing.image import ImageDataGenerator

DATA_DIR = './data'
MODEL_DIR = './model'
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 30
CLASSES = ['none', 'low', 'high']

os.makedirs(MODEL_DIR, exist_ok=True)

# Data augmentation for training
train_datagen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=20,
    width_shift_range=0.1,
    height_shift_range=0.1,
    shear_range=0.1,
    zoom_range=0.15,
    horizontal_flip=True,
    vertical_flip=True,
    brightness_range=[0.7, 1.3],
    validation_split=0.2,
)

train_gen = train_datagen.flow_from_directory(
    DATA_DIR, target_size=IMG_SIZE, batch_size=BATCH_SIZE,
    class_mode='categorical', subset='training', classes=CLASSES,
)
val_gen = train_datagen.flow_from_directory(
    DATA_DIR, target_size=IMG_SIZE, batch_size=BATCH_SIZE,
    class_mode='categorical', subset='validation', classes=CLASSES,
)

# MobileNetV2 transfer learning — optimized for mobile/edge deployment
base = tf.keras.applications.MobileNetV2(
    input_shape=(*IMG_SIZE, 3), include_top=False, weights='imagenet'
)
base.trainable = False  # Freeze base during initial training

model = models.Sequential([
    base,
    layers.GlobalAveragePooling2D(),
    layers.Dropout(0.3),
    layers.Dense(128, activation='relu'),
    layers.Dropout(0.2),
    layers.Dense(len(CLASSES), activation='softmax'),
])

model.compile(
    optimizer=tf.keras.optimizers.Adam(1e-3),
    loss='categorical_crossentropy',
    metrics=['accuracy'],
)

model.summary()

# Phase 1: Train head only
print('\n=== Phase 1: Training classification head ===')
history = model.fit(
    train_gen, validation_data=val_gen, epochs=EPOCHS // 2,
    callbacks=[
        tf.keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True),
        tf.keras.callbacks.ModelCheckpoint(f'{MODEL_DIR}/best_model.keras', save_best_only=True),
    ]
)

# Phase 2: Fine-tune top layers of base
print('\n=== Phase 2: Fine-tuning top layers ===')
base.trainable = True
for layer in base.layers[:-20]:
    layer.trainable = False

model.compile(optimizer=tf.keras.optimizers.Adam(1e-5), loss='categorical_crossentropy', metrics=['accuracy'])
model.fit(
    train_gen, validation_data=val_gen, epochs=EPOCHS // 2,
    callbacks=[
        tf.keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True),
        tf.keras.callbacks.ModelCheckpoint(f'{MODEL_DIR}/best_model.keras', save_best_only=True),
    ]
)

model.save(f'{MODEL_DIR}/mitescout_model.keras')
print(f'\n✅ Model saved to {MODEL_DIR}/mitescout_model.keras')
print('Run export_tflite.py to convert for mobile deployment.')
