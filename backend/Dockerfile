FROM debian:bookworm-slim

RUN apt-get update && \
    apt-get install -y g++ make inotify-tools && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY server.cpp httplib.h ./

COPY watch.sh /usr/local/bin/watch.sh

RUN chmod +x /usr/local/bin/watch.sh

EXPOSE 8080

CMD ["/usr/local/bin/watch.sh"]