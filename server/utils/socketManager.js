let io;
const setIO = (socketIOInstance) => {
    io = socketIOInstance;
};
const getIO = () => io;
module.exports = { setIO, getIO };