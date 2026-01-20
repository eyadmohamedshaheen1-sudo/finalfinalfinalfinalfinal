import db

print("Testing DB connection...")
res = db.fetchall("SELECT name FROM sys.databases")
print(res)
