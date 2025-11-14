from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app) 


COUPONS = {
    "amazon": ["SAVE10", "FALL15", "DISCOUNT5", "CODESHERE", "CLIPCOUPON" ],
    "walmart": ["WAL10", "WAL15"]
}

@app.route("/coupons", methods=["GET"])
def get_coupons():
    store = request.args.get("store", "").lower()
    return jsonify(COUPONS.get(store, []))

if __name__ == "__main__":
    app.run(host='0.0.0.0', debug=True, port=8000) 
