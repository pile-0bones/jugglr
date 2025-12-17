import uuid
import boto3


# AWS key & secret keys here
PUBLIC_BUCKET = 'AWS username'
STORAGE_URL = 'https://s3.amazonaws.com/' + PUBLIC_BUCKET + '/'

def get_table(name):
    dbclient = boto3.resource(service_name='dynamodb',
                            region_name='us-east-1',
                            aws_access_key_id=AWSKEY,
                            aws_secret_access_key=AWSSECRET)
    return dbclient.Table(name)


def get_public_bucket():
    s3client = boto3.resource(service_name = 's3',
                              region_name = 'us-east-1',
                              aws_access_key_id = AWSKEY,
                              aws_secret_access_key=AWSSECRET)

    bucket = s3client.Bucket(PUBLIC_BUCKET)

    return bucket

def find_user(Username):
    table = get_table('Clowns')
    lower = Username.lower()

    for item in table.scan()['Items']:
        if lower == item['username']:
            return item
    return {'username': 'NF'}

def add_user(Username, Password):
    lower = Username.lower()

    user = {'username': lower,
            'password': Password,
            'displayname': Username,
            'pfp': 'clown.png'}
    table = get_table('Clowns')
    table.put_item(Item=user)

def add_honk(HonkID, op, title, honkText, filename, date, parent):
    honk = {'honkID':HonkID,
            'op':op,
            'title':title,
            'honkText':honkText,
            'image':filename,
            'date':date,
            'parentID': parent}
    table = get_table('Honks')
    table.put_item(Item=honk)


def list_honks():
    table = get_table('Honks')
    results = []
    for item in table.scan()['Items']:
        results.append(item)
    return results

def list_user_honks(user):
    table = get_table('Honks')
    results = []
    for item in table.scan()['Items']:
        if item['op'] == user:
            results.append(item)
    return results

def list_honk_replies(ParentID):
    table = get_table('Honks')
    results = []
    for item in table.scan()['Items']:
        if item['parentID'] == ParentID:
            results.append(item)
        if item['honkID']  == ParentID:
            parent = item
    results.append(parent)
    return results

def delete_honk(honkID):
    table = get_table('Honks')
    bucket = get_public_bucket()

    for item in table.scan()['Items']:
        if item['parentID'] == honkID or item['honkID'] == honkID:
            if 'image' in item and item['image']:
                bucket.Object(item['image']).delete()
            table.delete_item(Key={'honkID':item['honkID']})

def update_profile(username, bio, pfp):
    table = get_table('Clowns')
    update_expressions = []
    expr_attr_values = {}

    if bio:
        update_expressions.append("bio = :b")
        expr_attr_values[":b"] = bio

    if pfp:
        update_expressions.append("pfp = :p")
        expr_attr_values[":p"] = pfp

    if not update_expressions:
        return

    update_expression = "SET " + ", ".join(update_expressions)

    table.update_item(Key={"username": username}, UpdateExpression=update_expression, ExpressionAttributeValues=expr_attr_values)


def add_remember_key(username):
    table = get_table('Remember')
    key = str(uuid.uuid4()) + str(uuid.uuid4())
    item = {'key':key, 'username':username}
    table.put_item(Item=item)
    return key