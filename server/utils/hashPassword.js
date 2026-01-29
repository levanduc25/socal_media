const bcrypt = require('bcrypt')
const hashPassword = async  (password) => {
    const saltRound = 10;
    return await bcrypt.hash(password, saltRound)
}
module.exports = hashPassword;