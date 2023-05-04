<template>
    <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28 p-40">
        <b-form @submit="onSubmit" @reset="onReset">
            <b-row>
                <b-col cols="12" md="6">
                    <b-form-group id="input-group-1" label="客户手机号" label-for="input-1">
                        <b-form-input id="input-1" v-model="form.email" type="number" required
                            placeholder="必填，正确的客户手机号"></b-form-input>
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="6">
                    <b-form-group id="input-group-3" label="客户手机号" label-for="input-3">
                        <b-form-input class="mt-1" id="input-3" v-model="form.email" type="number"
                            required placeholder="2255531115"></b-form-input>
                            <small class="form-text color695AFF">Anna Lin(剩余积分300)</small>
                    </b-form-group>
                </b-col>
            </b-row>

            <b-row>
                <b-col cols="12" md="6">
                    <b-form-group id="input-group-2" label="增减类型" label-for="input-2">
                        <v-select id="input-2" v-model="orderStatus" :options="orderStatusOPtions" :clearable="false" />
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row>
                <b-col cols="12" md="6">
                    <b-form-group id="input-group-3" label="积分值" label-for="input-3">
                        <b-form-input id="input-3" v-model="form.email" type="number" required
                            placeholder="积分值"></b-form-input>
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row>
                <b-col cols="12" md="6">
                    <b-form-group id="input-group-3" label="备注" label-for="input-3">
                        <b-form-input id="input-3" v-model="form.email" type="number" required
                            placeholder="备注说明"></b-form-input>
                    </b-form-group>
                </b-col>
            </b-row>

            <b-button class="mt-2 w-94" variant="primary" @click="queryList">{{ $t('save') }}</b-button>

        </b-form>

    </div>
</template>

<script>
import vSelect from 'vue-select'
export default {
    components: {
        vSelect
    },
    data() {
        return {
            form: {
                email: '',
                name: '',
            },

        }
    },
    methods: {
        onSubmit(evt) {
            evt.preventDefault()
            alert(JSON.stringify(this.form))
        },
        onReset(evt) {
            evt.preventDefault()
            // Reset our form values
            this.form.email = ''
            this.form.name = ''
            this.form.food = null
            this.form.checked = []
            // Trick to reset/clear native browser form validation state
            this.show = false
            this.$nextTick(() => {
                this.show = true
            })
        }
    }
}
</script>
<style lang="scss" scoped></style>