FROM debian:bookworm-slim

RUN apt-get update && \
    apt-get install -y g++ make && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY server.cpp .
COPY httplib.h .

RUN g++ -std=c++17 -O2 -pthread server.cpp -o server

CMD ["./server"]