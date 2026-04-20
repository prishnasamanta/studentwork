const http = require('http');
const manager = require('./manager');
const logger = require('./logger');

const server = http.createServer(async (req, res) => {
    const { method, url } = req;
    const urlParts = url.split('/');
    const id = urlParts[2];

    // Helper for JSON responses
    const sendJSON = (statusCode, data) => {
        res.writeHead(statusCode, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
    };

    try {
        // GET /students
        if (method === 'GET' && url === '/students') {
            const data = await manager.listStudents();
            logger.emit('info', 'Fetched all students');
            return sendJSON(200, data);
        }

        // GET /students/:id
        if (method === 'GET' && url.startsWith('/students/')) {
            const students = await manager.listStudents();
            const student = students.find(s => s.id === id);
            if (!student) {
                logger.emit('warning', `Student ID ${id} not found`);
                return sendJSON(404, { error: "Not Found" });
            }
            return sendJSON(200, student);
        }

        // POST /students
        if (method === 'POST' && url === '/students') {
            let body = '';
            req.on('data', chunk => { body += chunk.toString(); });
            req.on('end', async () => {
                try {
                    const studentData = JSON.parse(body);
                    const newStudent = await manager.addStudent(studentData);
                    logger.emit('info', `Added student: ${newStudent.id}`);
                    sendJSON(201, newStudent);
                } catch (err) {
                    logger.emit('error', err.message);
                    sendJSON(400, { error: err.message });
                }
            });
            return;
        }

        // DELETE /students/:id
        if (method === 'DELETE' && url.startsWith('/students/')) {
            try {
                await manager.removeStudent(id);
                logger.emit('info', `Deleted student: ${id}`);
                return sendJSON(200, { message: "Deleted successfully" });
            } catch (err) {
                logger.emit('warning', err.message);
                return sendJSON(404, { error: err.message });
            }
        }

        // Default 404
        sendJSON(404, { error: "Route not found" });

    } catch (error) {
        logger.emit('error', `Server Error: ${error.message}`);
        sendJSON(500, { error: "Internal Server Error" });
    }
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    logger.emit('info', `Server started on port ${PORT}`);
});

