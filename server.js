const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static(__dirname));

const rooms = {}; 

io.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('join-room', (data) => {
        currentRoom = data.room;
        socket.join(data.room);
        
        if (!rooms[data.room]) rooms[data.room] = [];
        rooms[data.room].push(socket.id);

        console.log(`Kullanıcı ${data.room} odasına katıldı.`);
        socket.broadcast.to(data.room).emit('player-info', data);
    });

    socket.on('sync-action', (data) => {
        if (data.room) {
            io.to(data.room).emit('update-game', data);
        }
    });

    const handleLeave = () => {
        if (currentRoom) {
            console.log(`${currentRoom} odasında ayrılma algılandı.`);
            io.to(currentRoom).emit('player-left');
            delete rooms[currentRoom];
            currentRoom = null;
        }
    };

    socket.on('leave-request', handleLeave);
    socket.on('disconnect', handleLeave);
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => console.log(`Sunucu ${PORT} portunda aktif!`));