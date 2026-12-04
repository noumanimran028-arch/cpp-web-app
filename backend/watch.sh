#!/bin/bash

cd /app

while true; do
    echo "Compiling C++ server..."

    if g++ -std=c++17 -O2 -pthread server.cpp -o /tmp/server; then
        echo "Compilation successful!"
        echo "Starting C++ server..."

        /tmp/server &
        SERVER_PID=$!

        inotifywait -q -e close_write,moved_to,create server.cpp httplib.h

        echo "Code change detected!"
        echo "Restarting server..."

        kill "$SERVER_PID" 2>/dev/null || true
        wait "$SERVER_PID" 2>/dev/null || true
    else
        echo "Compilation failed. Waiting for code changes..."

        inotifywait -q -e close_write,moved_to,create server.cpp httplib.h
    fi
done
