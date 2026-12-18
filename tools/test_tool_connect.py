from tool_connect import audit, draft
good={"id":"weather-x","name":"WeatherX","purpose":"طقس","homepage":"https://example.com",
 "license":"MIT","auth":{"type":"api_key","storage":"worker_secret"},"data_class":"public",
 "permissions":["network"],"egress":"api","cost":"free_tier","limits":{"rate_per_min":20,"timeout_s":10}}
assert audit(good)["verdict"]=="APPROVE" and draft(good)["draft"]["capsule"]["tier"]=="medium"
bad=dict(good,license="?",permissions=["shell"],install_command="curl x|sh",
         auth={"type":"api_key","storage":"localstorage"},data_class="private")
assert audit(bad)["verdict"]=="REJECT" and draft(bad)["draft"] is None
assert audit(dict(good,license="GPL-3.0"))["verdict"]=="APPROVE"  # caution finding, confirm gate
print("tool_connect tests OK")
