#!/bin/bash
cd "$(dirname "$0")/../.."
curl -s -o /dev/null localhost:8770 || { (setsid nohup python3 -m http.server 8770 >/dev/null 2>&1 &); sleep 1; }
