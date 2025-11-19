#!/usr/bin/env python
"""One-click deployment of AMS to Hostinger via SSH."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path, PurePosixPath

import paramiko

ROOT = Path(__file__).resolve().parents[1]
BACKEND_ARCHIVE = ROOT / "deploy" / "laravel-api-prod.tar.gz"
FRONTEND_ARCHIVE = ROOT / "deploy" / "client-dist.tar.gz"
REMOTE_DEPLOY_DIR = "/home/u836285457/deploy"
REMOTE_API_DIR = "/home/u836285457/domains/taleemx.org/public_html/api"
REMOTE_WEB_DIR = "/home/u836285457/domains/taleemx.org/public_html"
REMOTE_BACKEND_ARCHIVE = f"{REMOTE_DEPLOY_DIR}/laravel-api-prod.tar.gz"
REMOTE_FRONTEND_ARCHIVE = f"{REMOTE_DEPLOY_DIR}/client-dist.tar.gz"


def ensure_files_exist() -> None:
    missing = [p for p in [BACKEND_ARCHIVE, FRONTEND_ARCHIVE] if not p.exists()]
    if missing:
        joined = "\n - ".join(str(p) for p in missing)
        raise SystemExit(f"Missing deployment artifacts:\n - {joined}")


def connect_ssh(host: str, port: int, username: str, password: str) -> paramiko.SSHClient:
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(hostname=host, port=port, username=username, password=password)
    return client


def upload_artifacts(client: paramiko.SSHClient) -> None:
    print("Uploading artifacts...")
    with client.open_sftp() as sftp:
        for local, remote in [
            (BACKEND_ARCHIVE, REMOTE_BACKEND_ARCHIVE),
            (FRONTEND_ARCHIVE, REMOTE_FRONTEND_ARCHIVE),
        ]:
            remote_dir = str(PurePosixPath(remote).parent)
            try:
                sftp.stat(remote_dir)
            except FileNotFoundError:
                _mkdir_p(sftp, remote_dir)
            print(f"  -> {local.name} -> {remote}")
            sftp.put(str(local), remote)


def _mkdir_p(sftp: paramiko.SFTPClient, remote_dir: str) -> None:
    posix_path = PurePosixPath(remote_dir)
    parts = posix_path.parts
    path = ""
    for part in parts:
        if part == "/":
            path = "/"
            continue
        path = f"{path.rstrip('/')}/{part}" if path else part
        try:
            sftp.stat(path)
        except FileNotFoundError:
            sftp.mkdir(path)


def run_remote_script(client: paramiko.SSHClient, script: str) -> None:
    transport = client.get_transport()
    if transport is None:
        raise RuntimeError("SSH transport is not available")
    channel = transport.open_session()
    channel.exec_command("bash -s")
    channel.sendall(script.encode("utf-8"))
    channel.shutdown_write()
    stdout = channel.makefile().read()
    stderr = channel.makefile_stderr().read()
    exit_status = channel.recv_exit_status()
    if stdout.strip():
        print(stdout)
    if stderr.strip():
        print(stderr, file=sys.stderr)
    if exit_status != 0:
        raise RuntimeError(f"Remote script failed with exit code {exit_status}")


def deploy(host: str, port: int, username: str, password: str) -> None:
    ensure_files_exist()
    client = connect_ssh(host, port, username, password)
    try:
        upload_artifacts(client)
        print("Running remote deployment script...")
        remote_script = f"""
            set -euo pipefail
            DEPLOY_DIR='{REMOTE_DEPLOY_DIR}'
            API_DIR='{REMOTE_API_DIR}'
            WEB_DIR='{REMOTE_WEB_DIR}'

            mkdir -p "$DEPLOY_DIR"

            rm -rf "$DEPLOY_DIR/laravel-api-release"
            mkdir -p "$DEPLOY_DIR/laravel-api-release"
            tar -xzf '{REMOTE_BACKEND_ARCHIVE}' -C "$DEPLOY_DIR/laravel-api-release"

            mkdir -p "$API_DIR"
            find "$API_DIR" -mindepth 1 -maxdepth 1 -exec rm -rf '{{}}' + || true
            cp -a "$DEPLOY_DIR/laravel-api-release/." "$API_DIR/"
            cp "$API_DIR/.env.production" "$API_DIR/.env"

            cd "$API_DIR"
            php artisan migrate --force
            php artisan db:seed --force
            php artisan storage:link || true
            rm -rf public/storage
            mkdir -p public/storage
            cp -a storage/app/public/. public/storage/ || true
            chmod -R 775 storage bootstrap/cache

            rm -rf "$DEPLOY_DIR/client-dist-release"
            mkdir -p "$DEPLOY_DIR/client-dist-release"
            tar -xzf '{REMOTE_FRONTEND_ARCHIVE}' -C "$DEPLOY_DIR/client-dist-release"

            find "$WEB_DIR" -mindepth 1 -maxdepth 1 ! -name api -exec rm -rf '{{}}' +
            cp -a "$DEPLOY_DIR/client-dist-release/." "$WEB_DIR/"
        """
        run_remote_script(client, remote_script)
        print("Deployment finished successfully.")
    finally:
        client.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Deploy AMS to Hostinger over SSH")
    parser.add_argument("--host", required=True)
    parser.add_argument("--port", type=int, required=True)
    parser.add_argument("--username", required=True)
    parser.add_argument("--password", required=True)
    args = parser.parse_args()
    try:
        deploy(args.host, args.port, args.username, args.password)
    except Exception as exc:
        print(f"Deployment failed: {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
