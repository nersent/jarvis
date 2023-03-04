FROM node:16

WORKDIR /home/jarvis

COPY ./build/packages/jarvis /home/jarvis/internal
RUN npm install --prefix /home/jarvis/internal
RUN npm link /home/jarvis/internal

RUN cd /home/jarvis

CMD ["echo", "Jarvis main environment initialized"]

CMD tail -f /dev/null
