const valueHandle = (req, res, next) => {
    if (req.body) {
        next();
    } else {
        res.status(400).json({ message: "Missing request body" });
    }
};

module.exports =  valueHandle 
