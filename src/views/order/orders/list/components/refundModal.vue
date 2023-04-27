<template>
    <div>
        <Modal v-model="isShowDialog" modalType="detail" title="退款" @cancel="dialogClose">
        
            <b-form @submit="onSubmit" @reset="onReset" v-if="show" style="width:40rem;margin:0 auto">
                <b-form-group id="input-group-1" aria-describedby="password-help-block" label="退款金额" label-for="input-1">
                    <b-form-input id="input-1" v-model="form.email" type="email" required
                        placeholder="Enter email"></b-form-input>
                </b-form-group>
                <b-form-text id="password-help-block">
                    实付金额:$39.99，最多可退$20.99
                </b-form-text>

                <b-form-group id="input-group-2" label="退款原因" label-for="input-2" class="mt-2">
                    <b-form-input id="input-2" v-model="form.name" required placeholder="Enter name"></b-form-input>
                </b-form-group>

                <b-form-group :label="$t('orderStatus')" label-for="input-default" class="mt-2">
                    <v-select v-model="form.food" label="label" :options="foods" :clearable="false" />
                </b-form-group>
            </b-form>

            <div slot="footer" class="dialog-footer">
                <el-button @click="dialogClose">取 消</el-button>
                <el-button type="primary" @click="dialogClose">退款金额</el-button>
            </div>
       
    </Modal>
    </div>
</template>

<script>
export default {
    props: {
        isShowDialog: {
            type: Boolean,
            default: false
        },

        defaultVariable: {
            type: Array,
            default: () => []
        },
    },
    data() {
        return {
            // isShowDialog: false,
            form: {
                email: '',
                name: '',
                food: null,
                checked: []
            },
            foods: [{ text: 'Select One', value: null }, 'Carrots', 'Beans', 'Tomatoes', 'Corn'],
            show: true
        };
    },
    methods: {
        dialogClose() {
            this.$emit('dialogClose')
        },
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