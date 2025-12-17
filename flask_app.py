
from flask import Flask, redirect, request, render_template, session, make_response
from flask_session import Session
import json
import uuid
import datetime
import clownutil

app = Flask(__name__)
app.config['SESSION_PERMANENT'] = False
app.config['SESSION_TYPE'] = 'filesystem'
Session(app)

def is_logged_in():
    if not session.get('email'):
        return False
    return True


# ----- CODE FOR FINAL PROJECT ----- #

# Loose Functions

def is_locked_in():
    if not session.get('username'):
        return False
    return True


# Site navigation

@app.route('/final')
def entrance():
    return render_template('entrance.html')

@app.route('/jugglr/login')
def clogin():
    if session.get('username'):
        return redirect('/jugglr/home')
    return render_template('clogin.html')

@app.route('/jugglr/register')
def register():
    return render_template('register.html')

@app.route('/jugglr/home')
def clowntube():
    if not is_locked_in():
        return redirect('/jugglr/login')

    return render_template('clowntube.html')

@app.route('/jugglr/clown/<user>')
def loadprofile(user):
    u = clownutil.find_user(user)

    if u['username'] == 'NF':
        return render_template('nouser.html')

    return render_template('clownprofile.html', give=u)

@app.route('/jugglr/post/<honkid>')
def postpage(honkid):
    return render_template('postview.html', give=honkid)

# Site Functionality

@app.route('/clogin')
def tryclogin():
    username  = request.args.get('username', '').lower()
    password = request.args.get('password', '')
    if username == '' or password == '':
        return {'result': 'Bad Login'}
    table = clownutil.get_table('Clowns')
    item = table.get_item(Key={'username': username})
    if 'Item' not in item:
        return {'result': 'User not found'}

    user = item['Item']
    if password != user['password']:
        return {'result': 'Invalid password'}

    session['username'] = user['displayname']
    response = make_response({'result': 'OK'})

    remember = request.args.get('remember', 'no')
    if (remember == 'no'):
        response.delete_cookie('remember')
    else:
        key = clownutil.add_remember_key(user['username'])
        response.set_cookie('remember', key, 60 * 60 * 24 * 14)

    return response

@app.route('/clogout')
def clogout():
    session.pop('username', None)

    response = make_response(redirect('/clogin'))
    response.delete_cookie('remember')
    return redirect('/final')

@app.route('/cregister')
def cregister():
    username  = request.args.get('username', '')
    password = request.args.get('password', '')
    lower = username.lower()
    if username == '' or password == '':
        return {'result': 'Bad Login'}
    table = clownutil.get_table('Clowns')

    item = table.get_item(Key={'username': lower})
    if 'Item' in item:
        return {'result': 'User already exists!'}

    clownutil.add_user(username, password)

    session['username'] = username
    response = make_response({'result':'OK'})

    remember = request.args.get('remember', 'no')
    if (remember == 'no'):
        response.delete_cookie('remember')
    else:
        key = clownutil.add_remember_key(lower)
        response.set_cookie('remember', key, 60 * 60 * 24 * 14)

    return response

@app.route('/listhonks')
def listhonks():
    honks = clownutil.list_honks()
    user = session['username']
    results = {'results':honks, 'user':user}
    return results

@app.route('/listuserhonks/<user>')
def listuserhonks(user):
    results = clownutil.list_user_honks(user)
    user = session['username']
    return {'results':results, 'user':user}

@app.route('/listhonkreplies/<parentID>')
def listhonkreplies(parentID):
    results = clownutil.list_honk_replies(parentID)
    parent = results.pop()
    return {'results':results, 'parent':parent}

@app.route('/getuser')
def getuser():
    user = session['username']
    return{'username': user}

@app.route('/uploadhonk', methods=['POST'])
def uploadhonk():
    title = request.form.get('drafttitle')
    honkText = request.form.get('drafttext')
    parent = request.form.get('draftparent')
    file = request.files.get('draftfile')
    filename = ''
    ct = None

    if file and file.filename:
        original_filename = file.filename
        filename = f"{uuid.uuid4()}_{original_filename}"

        if original_filename.endswith('.png'):
            ct = 'image/png'
        else:
            ct = 'image/jpeg'

    honkID = str(uuid.uuid4())
    date = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    op = session['username']

    clownutil.add_honk(honkID, op, title, honkText, filename, date, parent)

    if file and filename:
        bucket = clownutil.get_public_bucket()
        bucket.upload_fileobj(file, filename, ExtraArgs={"ContentType": ct})

    return {'results': 'OK'}

@app.route('/deletehonk', methods=['POST'])
def deletehonk():
    honkID = request.form.get('honkID')
    clownutil.delete_honk(honkID)
    return {'results': 'OK'}

@app.route ('/updateprofile', methods=['POST'])
def updateprofile():
    username = request.form.get('username')
    bio = request.form.get('bio')
    file = request.files.get('pfp')
    filename = ''
    ct = None

    if file and file.filename:
        original_filename = file.filename
        filename = f"{uuid.uuid4()}_{original_filename}"

        if original_filename.endswith('.png'):
            ct = 'image/png'
        else:
            ct = 'image/jpeg'

    clownutil.update_profile(username, bio, filename)

    if file and filename:
        bucket = clownutil.get_public_bucket()
        bucket.upload_fileobj(file, filename, ExtraArgs={"ContentType": ct})

    return {'results': 'OK'}