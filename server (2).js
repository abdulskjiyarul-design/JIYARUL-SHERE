const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 1e8,
  cors: { origin: "*" }
});

const rawHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Jiyarul Sharing Pro</title>
<script src="/socket.io/socket.io.js"></script>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  body { background: #efeae2; height: 100dvh; display: flex; flex-direction: column; overflow: hidden; }
  
  #auth-screen { position: fixed; inset: 0; background: #008069; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .auth-card { background: #fff; width: 100%; max-width: 380px; border-radius: 16px; padding: 24px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.2); }
  .auth-card h2 { color: #008069; margin-bottom: 16px; }
  .dp-upload { width: 90px; height: 90px; border-radius: 50%; background: #e9edef; margin: 0 auto 14px; display: flex; align-items: center; justify-content: center; overflow: hidden; cursor: pointer; border: 2px solid #008069; position: relative; }
  .dp-upload img { width: 100%; height: 100%; object-fit: cover; }
  .auth-card input { width: 100%; padding: 12px; margin-bottom: 12px; border: 1px solid #ccc; border-radius: 8px; font-size: 15px; }
  .auth-card button { width: 100%; padding: 12px; background: #008069; color: #fff; border: none; border-radius: 8px; font-size: 16px; font-weight: bold; cursor: pointer; }

  header { background: #008069; color: #fff; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 1px 3px rgba(0,0,0,0.2); z-index: 10; }
  .user-info { display: flex; align-items: center; gap: 10px; }
  .avatar { width: 40px; height: 40px; border-radius: 50%; background: #ccc; object-fit: cover; }
  .user-details h3 { font-size: 16px; font-weight: 600; }
  .user-details span { font-size: 12px; opacity: 0.85; }
  .header-actions { display: flex; gap: 10px; }
  .icon-btn { background: rgba(255,255,255,0.15); border: none; color: #fff; width: 38px; height: 38px; border-radius: 50%; font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center; }

  #screen-panel { display: none; background: #111b21; color: #fff; flex-direction: column; align-items: center; padding: 8px; border-bottom: 2px solid #008069; }
  #remote-video { width: 100%; max-height: 42vh; background: #000; border-radius: 8px; object-fit: contain; }
  .screen-controls { display: flex; gap: 10px; margin-top: 8px; align-items: center; }
  .stop-btn { background: #ea0038; color: #fff; border: none; padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: bold; cursor: pointer; }

  #chat-box { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
  .msg { max-width: 78%; padding: 8px 12px; border-radius: 10px; position: relative; font-size: 15px; line-height: 1.4; box-shadow: 0 1px 1px rgba(0,0,0,0.1); word-wrap: break-word; }
  .msg.sent { align-self: flex-end; background: #d9fdd3; border-top-right-radius: 0; }
  .msg.received { align-self: flex-start; background: #fff; border-top-left-radius: 0; }
  .msg-sender { font-size: 12px; font-weight: bold; color: #008069; margin-bottom: 3px; display: flex; align-items: center; gap: 6px; }
  .msg-sender img { width: 18px; height: 18px; border-radius: 50%; object-fit: cover; }
  .msg-meta { font-size: 11px; color: #667781; text-align: right; margin-top: 4px; display: flex; justify-content: flex-end; align-items: center; gap: 6px; }
  .del-trigger { cursor: pointer; font-size: 13px; opacity: 0.7; }
  
  .media-box img, .media-box video { max-width: 100%; max-height: 260px; border-radius: 8px; margin-top: 4px; display: block; }
  .pdf-box { background: #f0f2f5; padding: 10px; border-radius: 8px; display: flex; align-items: center; gap: 8px; margin-top: 4px; color: #111b21; font-weight: 500; }
  .save-btn { display: inline-block; margin-top: 6px; background: #008069; color: #fff; text-decoration: none; padding: 5px 10px; border-radius: 6px; font-size: 12px; font-weight: bold; }

  footer { background: #f0f2f5; padding: 8px 10px; display: flex; align-items: center; gap: 8px; }
  #msg-input { flex: 1; padding: 11px 14px; border: none; border-radius: 24px; font-size: 15px; outline: none; background: #fff; }
  .send-btn { background: #008069; color: #fff; border: none; width: 42px; height: 42px; border-radius: 50%; font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center; }

  #delete-modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2000; align-items: center; justify-content: center; padding: 20px; }
  .modal-box { background: #fff; width: 100%; max-width: 310px; border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 10px; }
  .modal-box h4 { color: #111b21; margin-bottom: 4px; }
  .modal-btn { padding: 11px; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; text-align: right; background: transparent; color: #008069; }
  .modal-btn.danger { color: #ea0038; }
</style>
</head>
<body>

<div id="auth-screen">
  <div class="auth-card">
    <h2>Jiyarul Sharing Pro</h2>
    <label class="dp-upload" for="dp-input">
      <img id="dp-preview" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23008069'><circle cx='12' cy='8' r='4'/><path d='M12 14c-6 0-8 3-8 6h16c0-3-2-6-8-6z'/></svg>" alt="DP">
    </label>
    <input type="file" id="dp-input" accept="image/*" hidden>
    <p style="font-size:12px; color:#666; margin-bottom:12px;">Tap photo to choose DP</p>
    <input type="text" id="user-name" placeholder="Enter your Name" required>
    <input type="tel" id="user-phone" placeholder="Enter Mobile Number" required>
    <button onclick="saveProfile()">Continue to Chat</button>
  </div>
</div>

<header>
  <div class="user-info">
    <img id="header-dp" class="avatar" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'><circle cx='12' cy='8' r='4'/><path d='M12 14c-6 0-8 3-8 6h16c0-3-2-6-8-6z'/></svg>">
    <div class="user-details">
      <h3 id="header-name">Jiyarul Pro</h3>
      <span id="online-status">Online</span>
    </div>
  </div>
  <div class="header-actions">
    <button class="icon-btn" title="Share HD Screen + Audio" onclick="startScreenShare()">🖥️</button>
    <button class="icon-btn" title="Edit Profile" onclick="editProfile()">⚙️</button>
  </div>
</header>

<div id="screen-panel">
  <video id="remote-video" autoplay playsinline></video>
  <div class="screen-controls">
    <span id="screen-label" style="font-size:13px;">🔴 Live HD Screen</span>
    <button class="stop-btn" onclick="stopScreenShare()">⏹ Stop</button>
  </div>
</div>

<div id="chat-box"></div>

<footer>
  <input type="file" id="file-input" accept="image/*,video/*,application/pdf" hidden onchange="handleFileSelect(event)">
  <button class="icon-btn" style="background:#fff; color:#54656f;" onclick="document.getElementById('file-input').click()">➕</button>
  <input type="text" id="msg-input" placeholder="Message" onkeypress="if(event.key==='Enter') sendMessage()">
  <button class="send-btn" onclick="sendMessage()">➤</button>
</footer>

<div id="delete-modal">
  <div class="modal-box">
    <h4>Delete message?</h4>
    <button id="btn-del-everyone" class="modal-btn danger" onclick="confirmDelete('everyone')">Delete for everyone</button>
    <button class="modal-btn" onclick="confirmDelete('me')">Delete for me</button>
    <button class="modal-btn" style="color:#667781;" onclick="closeDeleteModal()">Cancel</button>
  </div>
</div>

<script>
  const socket = io();
  const defaultDp = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23008069'><circle cx='12' cy='8' r='4'/><path d='M12 14c-6 0-8 3-8 6h16c0-3-2-6-8-6z'/></svg>";
  let currentUser = JSON.parse(localStorage.getItem('jiyarul_user') || 'null');
  let selectedDpBase64 = currentUser ? currentUser.dp : defaultDp;
  let targetDeleteId = null;

  if (currentUser) {
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('header-name').innerText = currentUser.name;
    document.getElementById('header-dp').src = currentUser.dp;
    document.getElementById('online-status').innerText = currentUser.phone;
  }

  document.getElementById('dp-input').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      selectedDpBase64 = reader.result;
      document.getElementById('dp-preview').src = selectedDpBase64;
    };
    reader.readAsDataURL(file);
  });

  function saveProfile() {
    const name = document.getElementById('user-name').value.trim();
    const phone = document.getElementById('user-phone').value.trim();
    if (!name || !phone) return alert('Please enter both Name and Number');
    currentUser = { id: phone, name: name, phone: phone, dp: selectedDpBase64 };
    localStorage.setItem('jiyarul_user', JSON.stringify(currentUser));
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('header-name').innerText = name;
    document.getElementById('header-dp').src = selectedDpBase64;
    document.getElementById('online-status').innerText = phone;
  }

  function editProfile() {
    document.getElementById('user-name').value = currentUser ? currentUser.name : '';
    document.getElementById('user-phone').value = currentUser ? currentUser.phone : '';
    document.getElementById('dp-preview').src = currentUser ? currentUser.dp : selectedDpBase64;
    document.getElementById('auth-screen').style.display = 'flex';
  }

  function sendMessage() {
    if (!currentUser) return;
    const input = document.getElementById('msg-input');
    const text = input.value.trim();
    if (!text) return;
    const msgData = {
      id: Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderDp: currentUser.dp,
      type: 'text',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    socket.emit('chat_message', msgData);
    input.value = '';
  }

  function handleFileSelect(event) {
    if (!currentUser) return;
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let fileType = 'file';
      if (file.type.startsWith('image/')) fileType = 'image';
      else if (file.type.startsWith('video/')) fileType = 'video';
      else if (file.type === 'application/pdf') fileType = 'pdf';

      const msgData = {
        id: Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderDp: currentUser.dp,
        type: fileType,
        fileName: file.name,
        fileData: reader.result,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      socket.emit('chat_message', msgData);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  socket.on('chat_history', (history) => {
    document.getElementById('chat-box').innerHTML = '';
    history.forEach(renderMessage);
  });

  socket.on('chat_message', (msg) => {
    renderMessage(msg);
  });

  socket.on('delete_everyone', (msgId) => {
    const el = document.getElementById('msg-' + msgId);
    if (el) el.remove();
  });

  function renderMessage(msg) {
    const isMe = currentUser && msg.senderId === currentUser.id;
    const div = document.createElement('div');
    div.className = 'msg ' + (isMe ? 'sent' : 'received');
    div.id = 'msg-' + msg.id;

    let contentHtml = '';
    if (msg.type === 'text') {
      contentHtml = '<div>' + escapeHtml(msg.text) + '</div>';
    } else if (msg.type === 'image') {
      contentHtml = '<div class="media-box"><img src="' + msg.fileData + '"><a class="save-btn" href="' + msg.fileData + '" download="' + msg.fileName + '">⬇ Save to Gallery</a></div>';
    } else if (msg.type === 'video') {
      contentHtml = '<div class="media-box"><video src="' + msg.fileData + '" controls></video><a class="save-btn" href="' + msg.fileData + '" download="' + msg.fileName + '">⬇ Save to Gallery</a></div>';
    } else if (msg.type === 'pdf') {
      contentHtml = '<div class="pdf-box">📄 ' + escapeHtml(msg.fileName) + '</div><a class="save-btn" href="' + msg.fileData + '" download="' + msg.fileName + '">⬇ Download PDF</a>';
    }

    const senderHeader = !isMe 
      ? '<div class="msg-sender"><img src="' + (msg.senderDp || defaultDp) + '"><span>' + escapeHtml(msg.senderName) + '</span></div>' 
      : '';

    const metaFooter = '<div class="msg-meta"><span>' + msg.time + '</span><span class="del-trigger" onclick="openDeleteModal(\'' + msg.id + '\', ' + isMe + ')">🗑️</span></div>';

    div.innerHTML = senderHeader + contentHtml + metaFooter;

    const box = document.getElementById('chat-box');
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function openDeleteModal(msgId, isMe) {
    targetDeleteId = msgId;
    document.getElementById('btn-del-everyone').style.display = isMe ? 'block' : 'none';
    document.getElementById('delete-modal').style.display = 'flex';
  }

  function closeDeleteModal() {
    targetDeleteId = null;
    document.getElementById('delete-modal').style.display = 'none';
  }

  function confirmDelete(mode) {
    if (!targetDeleteId) return;
    if (mode === 'me') {
      const el = document.getElementById('msg-' + targetDeleteId);
      if (el) el.remove();
    } else if (mode === 'everyone') {
      socket.emit('delete_everyone', targetDeleteId);
    }
    closeDeleteModal();
  }

  let localStream = null;
  let peerConnection = null;
  const rtcConfig = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

  async function startScreenShare() {
    try {
      localStream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } },
        audio: true
      });
      try {
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStream.getAudioTracks().forEach(track => localStream.addTrack(track));
      } catch (e) {}

      document.getElementById('screen-panel').style.display = 'flex';
      document.getElementById('remote-video').srcObject = localStream;
      document.getElementById('remote-video').muted = true;

      peerConnection = new RTCPeerConnection(rtcConfig);
      localStream.getTracks().forEach(track => peerConnection.addTrack(track, localStream));

      peerConnection.onicecandidate = (e) => {
        if (e.candidate) socket.emit('webrtc_ice', e.candidate);
      };

      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      socket.emit('webrtc_offer', offer);

      localStream.getVideoTracks()[0].onended = stopScreenShare;
    } catch (err) {
      alert('Screen share cancelled or permission denied.');
    }
  }

  socket.on('webrtc_offer', async (offer) => {
    peerConnection = new RTCPeerConnection(rtcConfig);
    peerConnection.ontrack = (e) => {
      document.getElementById('screen-panel').style.display = 'flex';
      const vid = document.getElementById('remote-video');
      vid.srcObject = e.streams[0];
      vid.muted = false;
    };
    peerConnection.onicecandidate = (e) => {
      if (e.candidate) socket.emit('webrtc_ice', e.candidate);
    };
    await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    socket.emit('webrtc_answer', answer);
  });

  socket.on('webrtc_answer', async (answer) => {
    if (peerConnection) await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
  });

  socket.on('webrtc_ice', async (candidate) => {
    if (peerConnection) await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
  });

  function stopScreenShare() {
    if (localStream) {
      localStream.getTracks().forEach(t => t.stop());
      localStream = null;
    }
    if (peerConnection) {
      peerConnection.close();
      peerConnection = null;
    }
    document.getElementById('screen-panel').style.display = 'none';
    socket.emit('webrtc_stop');
  }

  socket.on('webrtc_stop', () => {
    if (peerConnection) { peerConnection.close(); peerConnection = null; }
    document.getElementById('screen-panel').style.display = 'none';
  });

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
</script>
</body>
</html>`;

let messageHistory = [];

app.get('/', (req, res) => {
  res.send(rawHtml);
});

io.on('connection', (socket) => {
  socket.emit('chat_history', messageHistory);

  socket.on('chat_message', (msg) => {
    messageHistory.push(msg);
    if (messageHistory.length > 50) messageHistory.shift();
    io.emit('chat_message', msg);
  });

  socket.on('delete_everyone', (msgId) => {
    messageHistory = messageHistory.filter(m => m.id !== msgId);
    io.emit('delete_everyone', msgId);
  });

  socket.on('webrtc_offer', (offer) => socket.broadcast.emit('webrtc_offer', offer));
  socket.on('webrtc_answer', (answer) => socket.broadcast.emit('webrtc_answer', answer));
  socket.on('webrtc_ice', (candidate) => socket.broadcast.emit('webrtc_ice', candidate));
  socket.on('webrtc_stop', () => socket.broadcast.emit('webrtc_stop'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server running on port ' + PORT));
