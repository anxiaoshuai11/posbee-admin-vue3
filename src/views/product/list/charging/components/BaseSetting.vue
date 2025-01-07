<template>
    <!--基础信息-->
    <div id="menuBaseInfo">
        <b-row>
            <b-col lg="4" md="6" sm="12">
                <b-form-group class="form-group-required">
                    <template #label>
                        <div class="charge-name">
                            <span>{{ $t('chargeName') }}</span>
                            <span class="color999" v-show="baseForm.pluId" @click="$copyFun(baseForm.pluId)" style="cursor: pointer">PLU: {{ baseForm.pluId }}</span>
                        </div>
                    </template>
                    <validation-provider #default="{ errors }" :name="$t('chargeName')" rules="required">
                        <b-form-input v-trim v-model="baseForm.name" maxlength="100" :placeholder="$t('modifierNameRequire')" required />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
            <b-col lg="4" md="6" sm="12">
                <b-form-group :label="$t('Alt Name') + `（${firstLanguageName}）`">
                    <b-form-input v-trim v-model="baseForm.altName" :placeholder="$t('Alt Name')" maxlength="100" />
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="4" md="6" sm="12">
                <b-form-group :label="$t('kitchenName')">
                    <validation-provider #default="{ errors }" :name="$t('kitchenName')">
                        <b-form-input v-model="baseForm.kitchenName" maxlength="100" :placeholder="$t('kitchenDisplayName')" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
        </b-row>
    </div>
</template>

<script>
import { mapState } from 'vuex';
export default {
    props: {
        initData: {
            type: Object,
            default: () => {}
        }
    },
    computed: {
        ...mapState('user', ['firstLanguageName'])
    },
    data() {
        return {
            baseForm: {
                name: '',
                kitchenName: null
            }
        };
    },
    watch: {
        initData(newVal) {
            this.baseForm = JSON.parse(JSON.stringify(newVal));
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        }
    }
};
</script>

<style lang="scss" scoped>
.charge-name {
    display: flex;
    justify-content: space-between;
}
.colorPicker {
    left: 324px !important;
}
</style>
