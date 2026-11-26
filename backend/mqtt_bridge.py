import asyncio
import logging
import socket

logging.basicConfig(level=logging.INFO, format="[MQTT Bridge] %(asctime)s - %(message)s")

def get_lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "10.131.171.182"

LOCAL_IP = get_lan_ip()
LISTEN_PORT = 1883
FORWARD_IP = "127.0.0.1"
FORWARD_PORT = 1883

async def pipe(reader, writer):
    try:
        while True:
            data = await reader.read(4096)
            if not data:
                break
            writer.write(data)
            await writer.drain()
    except Exception:
        pass
    finally:
        writer.close()

async def handle_client(client_reader, client_writer):
    client_addr = client_writer.get_extra_info("peername")
    logging.info(f"Incoming connection from {client_addr}")
    try:
        broker_reader, broker_writer = await asyncio.open_connection(FORWARD_IP, FORWARD_PORT)
        await asyncio.gather(
            pipe(client_reader, broker_writer),
            pipe(broker_reader, client_writer),
            return_exceptions=True
        )
    except Exception as e:
        logging.error(f"Forwarding error: {e}")
    finally:
        client_writer.close()
        logging.info(f"Connection from {client_addr} terminated")

async def main():
    server = await asyncio.start_server(handle_client, LOCAL_IP, LISTEN_PORT)
    addr = server.sockets[0].getsockname()
    logging.info("=" * 65)
    logging.info(f" TRUSTMESH MQTT BRIDGE LISTENING ON LAN: {addr}")
    logging.info(f" (ESP32 should point to mqtt_server = \"{LOCAL_IP}\")")
    logging.info(f" Forwarding bidirectionally to Local Broker -> {FORWARD_IP}:{FORWARD_PORT}")
    logging.info("=" * 65)
    async with server:
        await server.serve_forever()

if __name__ == "__main__":
    asyncio.run(main())
