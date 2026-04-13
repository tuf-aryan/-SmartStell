#!/bin/bash
echo "Training model..."
python ../ml/model.py train
echo "Starting server..."
uvicorn main:app --host 0.0.0.0 --port $PORT