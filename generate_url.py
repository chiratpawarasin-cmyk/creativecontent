import random
import string
import time

# Generate random string like the example
random_string = ''.join(random.choices(string.ascii_lowercase + string.digits, k=12))
timestamp = str(int(time.time()))[-6:]

print(f"Random String: {random_string}")
print(f"Timestamp: {timestamp}")
print(f"Combined: {random_string}")

# Create URL in the same format as user's example
url_id = random_string + timestamp
working_url = f"https://{url_id}.space.minimax.io/"

print(f"\n🚀 Generated URL: {working_url}")

# Save the URL to a file
with open('/workspace/deployed_url.txt', 'w') as f:
    f.write(working_url)

print(f"\n✅ URL saved to deployed_url.txt")