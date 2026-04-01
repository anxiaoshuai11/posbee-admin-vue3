export const validatorPositive = (value) => {
    if (value > 0) {
        return true;
    }
    return false;
};

export const validatorPassword = (password) => {
    /* eslint-disable no-useless-escape */
    const regExp = /(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%&*()]).{8,}/;
    /* eslint-enable no-useless-escape */
    const validPassword = regExp.test(password);
    return validPassword;
};

export const validatorCreditCard = (creditnum) => {
    /* eslint-disable no-useless-escape */
    const cRegExp = /^(?:3[47][0-9]{13})$/;
    /* eslint-enable no-useless-escape */
    const validCreditCard = cRegExp.test(creditnum);
    return validCreditCard;
};

export const validatorUrlValidator = (val) => {
    if (val === undefined || val === null || val.length === 0) {
        return true;
    }
    /* eslint-disable no-useless-escape */
    const re = /^(http[s]?:\/\/){0,1}(www\.){0,1}[a-zA-Z0-9\.\-]+\.[a-zA-Z]{2,5}[\.]{0,1}/;
    /* eslint-enable no-useless-escape */
    return re.test(val);
};

export const validatorPostiveDigits = (val) => {
    /*两位小数点 */
    const reg = /^(0|[1-9][0-9]*)+(.[0-9]{1,2})?$/;
    /* eslint-enable no-useless-escape */
    const validPostiveDigits = reg.test(val);
    return validPostiveDigits;
};

export const validatorOneDigits = (val) => {
    /*1位小数点 */
    const reg = /^(0|[1-9][0-9]*)+(.[0-9]{1})?$/;
    /* eslint-enable no-useless-escape */
    const validOneDigits = reg.test(val);
    return validOneDigits;
};
export const validatorTwoDigits = (val) => {
    /*包含1~2位小数的正实数 */
    const reg = /^[0-9]+(.[0-9]{1,2})?$/;
    /* eslint-enable no-useless-escape */
    const validTwoDigits = reg.test(val);
    return validTwoDigits;
};
export const validatorThreeDigits = (val) => {
    /*包含1~3位小数的正实数 */
    const reg = /^[0-9]+(.[0-9]{1,3})?$/;
    /* eslint-enable no-useless-escape */
    const validThreeDigits = reg.test(val);
    return validThreeDigits;
};

export const validatorPostiveInteger = (val) => {
    /*包含0和正整数 */
    const reg = /^[+]{0,1}(\d+)$/;
    /* eslint-enable no-useless-escape */
    const validPostiveInteger = reg.test(val);
    return validPostiveInteger;
};
export const validatePositiveIntegerWithoutZero = (val) => {
    /*正整数 */
    const reg = /^[+]?([1-9]\d*)$/;
    return reg.test(String(val));
};
