<template>
    <Modal v-model="visible" :title="$t('created')" size="lg">
        <div class="box mt-32 mb-40">
            <div>
                <div class="mb-40 fw-700" v-if="defaultOrganization.merchantDetails">
                    <div class="title">{{ langReplace($t('alreadyHaveStore'), defaultOrganization.merchantDetails[0].merchantName) }}</div>
                    <div class="mt-8">{{ $t('isChainStore') }}</div>
                </div>
                <div>
                    <b-form-radio-group v-model="selected" stacked>
                        <b-form-radio value="1">
                            <div class="fs-14">{{ $t('createChainStore') }}</div>
                            <div class="mt-10">{{ $t('template.createChainStore') }}</div>
                        </b-form-radio>
                        <b-form-radio class="mt-40" value="2">
                            <div class="fs-14">{{ $t('createNewStore') }}</div>
                        </b-form-radio>
                    </b-form-radio-group>
                </div>
                <div class="input-box">
                    <b-form-input v-show="selected == 2" class="mt-10" v-model="name" :placeholder="$t('placeholder.createNewStore')" />
                    <div v-show="selected == 2 && !name" class="organization-name-require mt-8">{{ $t('organizationNameRequire') }}</div>
                </div>
            </div>
        </div>
        <template #footer>
            <b-button class="resetBtn ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="visible = false">{{ $t('cancel') }}</b-button>
            <b-button :disabled="(selected == 2 && !name) || loading" variant="primary" @click="submit">
                <b-spinner v-show="loading" class="mr-12" small />
                <span>{{ $t('confirmContinue') }}</span>
            </b-button>
        </template>
    </Modal>
</template>
<script>
import { add_organization } from '@/api/modules/organization';
export default {
    props: {
        defaultOrganization: {
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    data() {
        return {
            visible: false,
            selected: 1,
            name: '',
            loading: false
        };
    },
    computed: {},
    watch: {
        visible(newVal) {
            if (newVal) {
            }
        }
    },
    methods: {
        //确认提交
        submit() {
            //如果不创建新组织
            if (this.selected == 1) {
                this.$router.push({
                    path: `/apps/merchant/add`,
                    query: {
                        oId: this.defaultOrganization.id
                    }
                });
                return;
            }
            const params = {
                name: this.name
            };
            this.loading = true;
            add_organization(params)
                .then((res) => {
                    this.$message.success();
                    this.visible = false;
                    this.$router.push({
                        path: `/apps/merchant/add`,
                        query: {
                            oId: res
                        }
                    });
                })
                .catch((err) => {
                    console.log(err);
                })
                .finally(() => {
                    this.loading = false;
                });
        }
    }
};
</script>
<style lang="scss" scoped>
.box {
    display: flex;
    justify-content: center;
}
.title {
    text-align: center;
}
.input-box {
    padding-left: 20px;
    width: 328px;
    height: 38px;
}
.organization-name-require {
    color: red;
}
</style>
