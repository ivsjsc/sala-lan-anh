"""Run exact pinned upstream E29 locally; no secret output or remote requests."""
import os
import sys
import tempfile
import threading
import subprocess
import pathlib
import hashlib
from datetime import timedelta

ROOT = pathlib.Path(os.environ["HOTELCARE_E29_ROOT"]).resolve()
PINNED = {
"candidate/sala/gateway.py":"ca5c55e1f1a01458e1dc09885f21c2846a87601a",
"candidate/sala/catalog.py":"6c2540a8c32512948fa6c470db9b3652f8eaae4b",
"candidate/sala/sync.py":"7d664c5e54223e4b35f7eea328337a3a91b71e90",
"candidate/sala/test_gateway.py":"a89ad2341b207f3382970479b7e045d4b687ba98",
"cloud/control/sala-test.json":"0a29546b73a9cd64fd6bf65368e7d718942c1e1c",
"candidate/api-admin/credential_core.py":"d7060245be636830bbdb1c477273c0da21df50d2",
"contracts/openapi-v1.json":"0e482e8f550bb459e17abe6b821a1c71692d5668",
}
for rel,expected in PINNED.items():
    b=(ROOT/rel).read_bytes()
    assert hashlib.sha1(f"blob {len(b)}\0".encode()+b).hexdigest()==expected, rel
sys.path.insert(0,str(ROOT/"candidate/sala"))
import gateway
# Never copy real files. These keys are newly generated in TemporaryDirectory only.
test_file=pathlib.Path(__file__).with_name("e29.integration.test.mjs")
for scenario in ("happy","negative","faults","untrusted","scope","expired","revoked","rotated"):
    with tempfile.TemporaryDirectory() as tmp:
        d=pathlib.Path(tmp)
        http=gateway.server(d,0)
        thread=threading.Thread(target=http.serve_forever,daemon=True)
        thread.start()
        real_utc=gateway.utc
        try:
            http.registry.change("aster","issue",{"catalog.read"} if scenario=="scope" else gateway.SCOPES)
            http.registry.change("birch","issue")
            if scenario=="expired": gateway.utc=lambda: real_utc()+timedelta(days=2)
            if scenario in ("revoked","rotated"):
                ref=d/gateway.PROFILES["aster"]["credentialRef"]
                fd=os.open(d/"old-test-key",os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
                with os.fdopen(fd,"wb") as f:f.write(ref.read_bytes())
                http.registry.change("aster","revoke" if scenario=="revoked" else "rotate")
            env={**os.environ,"NODE_EXTRA_CA_CERTS":str(d/"test.crt"),"E29_DIR":str(d),"E29_CONFIG":str(ROOT/"cloud/control/sala-test.json"),"E29_ORIGIN":f"https://127.0.0.1:{http.server_port}","E29_SCENARIO":scenario}
            if scenario=="untrusted":env.pop("NODE_EXTRA_CA_CERTS",None)
            subprocess.run(["node","--test",str(test_file)],env=env,check=True,timeout=40)
        finally:
            gateway.utc=real_utc
            http.shutdown()
            http.server_close()
            thread.join(timeout=2)
print("PASS actual E29 cross-system HTTPS scenarios; temporary keys deleted.")
