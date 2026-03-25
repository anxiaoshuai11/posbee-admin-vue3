<template>
    <div>
        <div class="color999 mt-2">
            {{ $t('googleStatsCodeDesc') }}
        </div>
        <validation-observer ref="googleTagCodeObserver" #default="{ invalid }">
            <validation-provider #default="{ errors }" vid="googleTagCode" :name="$t('googleStatsCodeTitle')" rules="max:5000|googleTagCodeSafe">
                <b-form-textarea class="mt-2" v-model="googleTagCode" rows="4" max-rows="8" maxlength="5000" :placeholder="$t('googleStatsCodePlaceholder')" />
                <small class="text-danger d-block mt-1">{{ errors[0] }}</small>
            </validation-provider>
            <b-button class="w-94 mt-2 d-block" :disabled="invalid" variant="primary" @click="saveGoogleTagCode">{{ $t('save') }}</b-button>
        </validation-observer>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { extend } from 'vee-validate';
import { order_online_base_post, online_setting_get } from '@/api/modules/order';
import i18n from '@/libs/i18n';

const GOOGLE_ALLOW_HOSTS = ['googletagmanager.com', 'www.googletagmanager.com', 'google-analytics.com', 'www.google-analytics.com'];
const GOOGLE_HIGH_RISK_REG =
    /(document\.cookie|localStorage|sessionStorage|eval\s*\(|new\s+Function|XMLHttpRequest|fetch\s*\(|window\.location|location\.href|document\.write|createElement\s*\(\s*['"]script['"]|appendChild|javascript:)/i;
let googleTagCodeRuleRegistered = false;

function validateGoogleTagCodeContent(code) {
    const content = (code || '').trim();
    if (!content) {
        return { valid: true, message: '' };
    }
    if (content.length > 5000) {
        return { valid: false, message: i18n.t('googleStatsCodeMax') };
    }
    const scriptBlockReg = /<script\b[\s\S]*?<\/script>/gi;
    const scriptBlocks = content.match(scriptBlockReg) || [];
    if (!scriptBlocks.length) {
        return { valid: false, message: i18n.t('googleStatsCodeInvalidScript') };
    }
    // 允许 Google 官方复制代码中带有的 HTML 注释（如 <!-- Google tag (gtag.js) -->）
    const htmlCommentReg = /<!--[\s\S]*?-->/g;
    const nonScriptContent = content.replace(scriptBlockReg, '').replace(htmlCommentReg, '').trim();
    if (nonScriptContent) {
        return { valid: false, message: i18n.t('googleStatsCodeScriptOnly') };
    }

    const openScriptReg = /<script\b([^>]*)>/gi;
    let match = openScriptReg.exec(content);
    while (match) {
        const attrs = match[1] || '';
        if (/on\w+\s*=/.test(attrs)) {
            return { valid: false, message: i18n.t('googleStatsCodeNoEvent') };
        }
        const srcMatch = attrs.match(/\bsrc\s*=\s*(['"])(.*?)\1/i);
        if (srcMatch && srcMatch[2]) {
            let host = '';
            try {
                const normalizedUrl = srcMatch[2].startsWith('//') ? `https:${srcMatch[2]}` : srcMatch[2];
                host = new URL(normalizedUrl).hostname;
            } catch (e) {
                return { valid: false, message: i18n.t('googleStatsCodeSrcInvalid') };
            }
            if (!GOOGLE_ALLOW_HOSTS.includes(host)) {
                return { valid: false, message: i18n.t('googleStatsCodeOnlyOfficial') };
            }
        }
        match = openScriptReg.exec(content);
    }

    const urlReg = /(https?:)?\/\/[^\s"'<>]+/gi;
    const urlList = content.match(urlReg) || [];
    for (let i = 0; i < urlList.length; i++) {
        const url = urlList[i];
        try {
            const normalizedUrl = url.startsWith('//') ? `https:${url}` : url;
            const host = new URL(normalizedUrl).hostname;
            if (!GOOGLE_ALLOW_HOSTS.includes(host)) {
                return { valid: false, message: i18n.t('googleStatsCodeUrlNonOfficial') };
            }
        } catch (e) {
            return { valid: false, message: i18n.t('googleStatsCodeUrlInvalid') };
        }
    }
    if (GOOGLE_HIGH_RISK_REG.test(content)) {
        return { valid: false, message: i18n.t('googleStatsCodeHighRisk') };
    }
    const hasGoogleKeyword = /(gtag\s*\(|gtm\.js|googletagmanager|google-analytics|dataLayer)/i.test(content);
    if (!hasGoogleKeyword) {
        return { valid: false, message: i18n.t('googleStatsCodeKeywordMissing') };
    }
    return { valid: true, message: '' };
}

export default {
    data() {
        return {
            googleTagCode: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.initGoogleTagCodeRule();
        this.getGoogleTagCode();
    },
    methods: {
        getGoogleTagCode() {
            const params = {
                merchantId: this.merchantDetail.merchantId
            };
            online_setting_get(params).then((res) => {
                const onlineOrderBaseSettingVO = res.onlineOrderBaseSettingVO || {};
                this.googleTagCode = onlineOrderBaseSettingVO.googleStatisticCode || '';
            });
        },
        initGoogleTagCodeRule() {
            if (googleTagCodeRuleRegistered) {
                return;
            }
            extend('googleTagCodeSafe', {
                validate: (value) => {
                    const result = validateGoogleTagCodeContent(value);
                    return {
                        valid: result.valid,
                        data: { message: result.message }
                    };
                },
                message: (_, values) => values?.message || i18n.t('googleStatsCodeValidateFailed')
            });
            googleTagCodeRuleRegistered = true;
        },
        async saveGoogleTagCode() {
            if (this.$permissionIntercept(this.$route.name)) return;
            const isValid = await this.$refs.googleTagCodeObserver.validate();
            if (!isValid) {
                return;
            }
            const data = {
                merchantId: this.merchantDetail.merchantId,
                googleStatisticCode: this.googleTagCode.trim()
            };
            order_online_base_post(data)
                .then(() => {
                    this.$message.success();
                    this.getGoogleTagCode();
                })
                .catch(() => {
                    this.$message.error();
                });
        }
    }
};
</script>
