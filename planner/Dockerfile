FROM python:3.12-alpine
WORKDIR /app
COPY server.py .
COPY web ./web
ENV HOST=0.0.0.0 PORT=8790 PLANNER_DATA=/data
RUN adduser -D -u 1000 planner && mkdir -p /data && chown planner /data
USER planner
VOLUME /data
EXPOSE 8790
HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request,os;urllib.request.urlopen('http://127.0.0.1:'+os.environ['PORT']+'/')" || exit 1
CMD ["python", "server.py"]
