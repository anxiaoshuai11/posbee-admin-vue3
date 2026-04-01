<template>
    <div class="detail">
        <NavBar :title="$t('addressDetails')">
            <template slot="right">
                <div class="delete">{{ $t('delete') }}</div>
            </template>
        </NavBar>
        <div class="mapWrp">
            <button type="button" class="mapWrp-btn">Adjust Pin</button>
        </div>
        <div class="formWrp" role="form">
            <VeeForm ref="formRules" as="div" :validation-schema="schema">
                <VeeField name="street" v-model="form.street" v-slot="{}" class="input">
                    <MyInput :label="$t('streetOrBuilding')" placeholder="输入具体地址" v-model="form.street"></MyInput>
                </VeeField>
                <VeeField name="community" v-model="form.community" v-slot="{}" class="input">
                    <MyInput :label="$t('companyOrCommunity')" placeholder="输入具体地址" v-model="form.community"></MyInput>
                </VeeField>
                <VeeField name="nickName" v-model="form.nickName" v-slot="{}" class="input">
                    <MyInput :label="$t('recipient')" placeholder="收货人姓名" v-model="form.nickName"></MyInput>
                </VeeField>
                <VeeField name="mobile" v-model="form.mobile" v-slot="{}" class="input">
                    <MyInput label="联系方式" :placeholder="$t('inputPhoneNumber')" v-model="form.mobile"></MyInput>
                </VeeField>
                <div class="input">
                    <MyInput :label="$t('takeoutRemarks')" placeholder="详细描述" v-model="form.remark"></MyInput>
                </div>
            </VeeForm>
        </div>
        <div class="defaultWrp" @click="isDefault = !isDefault">
            <div class="defaultWrp-text">{{ $t('setDefault') }}</div>
            <div class="defaultWrp-radio" :class="isDefault ? 'radio-active' : ''">
                <img class="image" src="../../assets/images/common/icon_check.png" v-show="isDefault" alt="check icon" />
            </div>
        </div>
        <LongButton class="saveBtn" @click="saveFun"></LongButton>
    </div>
</template>

<script>
import { yup, toTypedSchema, usernameField } from '@/utils/formValidation.js';

export default {
    data() {
        return {
            isDefault: false,
            form: {
                street: '',
                community: '',
                nickName: '',
                mobile: '',
                remark: ''
            },
            schema: toTypedSchema(
                yup.object({
                    street: yup.string().required('请输入具体地址'),
                    community: yup.string().required('请输入具体地址'),
                    nickName: usernameField(
                        '请输入收货人',
                        `用户名不能含有 \\ / : * " < > | ' &`
                    ),
                    mobile: yup.string().required('请输入联系方式')
                })
            )
        };
    },
    methods: {
        async saveFun() {
            const { valid, errors } = await this.$refs.formRules.validate();
            if (!valid) {
                this.$toast(Object.values(errors)[0]);
                return;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.delete {
    color: #ff3a3a;
    font-weight: 400;
    font-size: 14px;
    line-height: 20px;
    padding-right: 16px;
}

.detail {
    padding-bottom: 30px;
}

.mapWrp {
    width: 100%;
    height: 140px;
    position: relative;
    background-color: #bfa;

    &-btn {
        width: fit-content;
        padding: 0 12px;
        height: 29px;
        background-color: #ff3a3a;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #ffffff;
        border-radius: 16px;
        font-weight: bold;
        position: absolute;
        bottom: 10px;
        left: 50%;
        transform: translateX(-50%);
    }
}

.formWrp {
    width: 100%;
    padding: 0 16px;
    box-sizing: border-box;

    .input {
        margin-top: 16px;
    }
}

.defaultWrp {
    width: 100%;
    height: 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 16px;
    box-sizing: border-box;
    margin-top: 20px;

    &-text {
        color: #333333;
        font-size: 14px;
        font-weight: bold;
        line-height: 20px;
    }

    &-radio {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 0.5px solid #cccccc;
        display: flex;
        justify-content: center;
        align-items: center;

        .image {
            width: 16px;
            height: 16px;
            margin: 0;
        }
    }

    .radio-active {
        background-color: #ff3a3a;
        border: 0.5px solid #ff3a3a;
    }
}

.saveBtn {
    padding: 0 16px;
    margin-top: 35px;
}
</style>
