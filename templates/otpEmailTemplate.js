
export function otpEmailTemplate(otp) {

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>

    <body style="
        margin: 0;
        padding: 0;
        background-color: #f4f4f4;
        font-family: Arial, sans-serif;
    ">

        <div style="
            max-width: 550px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(0,0,0,0.08);
        ">

            <div style="
                background-color: #111111;
                padding: 30px;
                text-align: center;
            ">
                <h1 style="
                    color: #ffffff;
                    margin: 0;
                    font-size: 30px;
                    letter-spacing: 3px;
                ">
                    B<span style="color: #dc2626;">.</span>STORE
                </h1>
            </div>

            <div style="padding: 35px 30px; text-align: center;">

                <h2 style="color: #222222;">
                    Password Reset Verification
                </h2>

                <p style="
                    color: #666666;
                    font-size: 15px;
                    line-height: 1.6;
                ">
                    Please use the verification code below
                    to reset your B.STORE account password.
                </p>

                <div style="
                    margin: 30px 0;
                    padding: 20px;
                    background-color: #fff1f2;
                    border: 1px dashed #dc2626;
                    border-radius: 10px;
                ">
                    <h1 style="
                        color: #dc2626;
                        font-size: 36px;
                        letter-spacing: 10px;
                        margin: 0;
                    ">
                        ${otp}
                    </h1>
                </div>

                <p style="
                    color: #777777;
                    font-size: 14px;
                ">
                    This verification code will expire in
                    <strong>5 minutes.</strong>
                </p>

                <p style="
                    color: #999999;
                    font-size: 13px;
                    line-height: 1.6;
                ">
                    If you did not request this code,
                    please ignore this email.
                </p>

            </div>

            <div style="
                background-color: #f8f8f8;
                padding: 20px;
                text-align: center;
            ">
                <p style="
                    color: #999999;
                    font-size: 12px;
                    margin: 0;
                ">
                    © ${new Date().getFullYear()} B.STORE.
                    All rights reserved.
                </p>
            </div>

        </div>

    </body>
    </html>
    `;
}
