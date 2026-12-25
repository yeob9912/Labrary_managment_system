export const validateLoginUser = (req, res, next) => {
    const data = req.body || {};
    const { email, password } = data;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "All fields are required."
        });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (typeof email !== "string" || !emailPattern.test(email.trim())) {
        return res.status(400).json({
            success: false,
            message: "Invalid email format."
        });
    }

    if (typeof password !== "string") {
        return res.status(400).json({
            success: false,
            message: "Password must be a string."
        });
    }

    next();
};
