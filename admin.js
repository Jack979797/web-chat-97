import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getDatabase,
    ref,
    onValue,
    push
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyDm0_nbkStCmpgIzGta4BUesPTt5Kh3r78",
    authDomain: "web-khac.firebaseapp.com",
    databaseURL: "https://web-khac-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "web-khac",
    storageBucket: "web-khac.appspot.com",
    messagingSenderId: "423943087602",
    appId: "1:423943087602:web:7261d79dc66a706d3e376b"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const userSelect = document.getElementById("user-select");
const messages = document.getElementById("messages");
const input = document.getElementById("admin-input");
const sendBtn = document.getElementById("admin-send");

let currentUser = "";
let lastSeen = {}; // thời gian admin xem từng khách

// ✅ Lưu thời gian khách gửi tin nhắn cuối
const lastMessageTime = {};

// ✅ Lắng nghe thay đổi từ tất cả user
onValue(ref(db, "chats"), (snapshot) => {
    const data = snapshot.val();
    userSelect.innerHTML = "<option disabled selected>-- Chọn người dùng --</option>";

    if (data) {
        for (const user in data) {
            const chat = data[user];
            const keys = Object.keys(chat);
            const lastMsg = chat[keys[keys.length - 1]];

            let label = user;
            lastMessageTime[user] = new Date(lastMsg.time).getTime() || 0;
            const seen = lastSeen[user] || 0;

            // ✅ Nếu có tin mới từ khách mà chưa xem → hiện 🔴
            if (lastMsg.sender !== "Admin" && lastMessageTime[user] > seen) {
                label += " 🔴";
            }

            const option = document.createElement("option");
            option.value = user;
            option.textContent = label;
            userSelect.appendChild(option);
        }
    }
});

// ✅ Khi chọn 1 khách để xem tin nhắn
userSelect.onchange = () => {
    currentUser = userSelect.value.replace(" 🔴", ""); // bỏ chấm đỏ
    const chatRef = ref(db, `chats/${currentUser}`);

    onValue(chatRef, (snapshot) => {
        const data = snapshot.val();
        messages.innerHTML = "";
        if (data) {
            const keys = Object.keys(data).reverse(); // mới nhất lên trên
            for (const key of keys) {
                const msg = data[key];
                const div = document.createElement("div");
                div.textContent = `${msg.sender}: ${msg.text} (${msg.time || ""})`;
                messages.appendChild(div);
            }
        }
        // ✅ Cập nhật đã xem
        lastSeen[currentUser] = Date.now();
    });
};

// ✅ Gửi tin nhắn từ Admin
sendBtn.onclick = () => {
    const msg = input.value.trim();
    if (msg && currentUser) {
        const chatRef = ref(db, `chats/${currentUser}`);
        push(chatRef, {
            sender: "Admin",
            receiver: currentUser,
            text: msg,
            time: new Date().toLocaleString()
        });
        input.value = "";
    }
};
