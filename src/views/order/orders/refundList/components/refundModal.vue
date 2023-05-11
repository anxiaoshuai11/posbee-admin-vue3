<template>
    <div>
        <Modal v-model="visible" modalType="detail" title="退款" @cancel="visible = false" id="modal-1">

            <b-form @submit="onSubmit" @reset="onReset" v-if="show" style="width:40rem;margin:0 auto">
                <b-form-group label="退款金额" id="input-group-2">
                    <b-input-group>
                        <b-form-input />
                        <b-input-group-append>
                            <b-button variant="outline-primary">
                                最多可退
                            </b-button>
                        </b-input-group-append>
                    </b-input-group>
                </b-form-group>
                <small class="color999">实付金额:$39.99，最多可退<span class="colorFF3A3A">$20.99</span></small>
                <!-- <b-form-text class="color999">
                    实付金额:$39.99，最多可退<span class="colorFF3A3A">$20.99</span>
                </b-form-text> -->

                <b-form-group  label="退款原因" class="mt-2">
                    <v-select v-model="form.food" label="label" :options="refundWayOptions" :clearable="false" @input="refundOptionChange" />
                </b-form-group>
                <b-form-group  label="其他原因" class="mt-2" v-show="refundOtherReason">
                    <b-form-input placeholder="请输入" />
                </b-form-group>

                <b-form-group label="退款方式"  class="mt-2">
                    <v-select v-model="form.refundMethods" label="label" :options="foods" :clearable="false" />
                </b-form-group>
            </b-form>

            <div slot="footer" class="dialog-footer">
                <el-button @click="visible = false">取 消</el-button>
                <el-button type="primary" @click="visible = false">退款金额</el-button>
            </div>

        </Modal>
    </div>
</template>

<script>
export default {
    props: {

        defaultVariable: {
            type: Array,
            default: () => []
        },
    },
    data() {
        return {
            visible: false,
            form: {
                email: '',
                name: '',
                food: null,
                checked: []
            },
            foods: [{ text: 'Select One', value: null }, 'Carrots', 'Beans', 'Tomatoes', 'Corn'],
            show: true,
            refundWayOptions:[{ text: 'Select One', value: null }, 'Carrots', 'Beans', 'Tomatoes', '其他原因'],
            refundOtherReason: false
        };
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
        },
        refundOptionChange(val){
            if(val === '其他原因'){
                this.refundOtherReason = true
            }else{
                this.refundOtherReason = false
            }
        }
    }
}
</script>

<style lang="scss" scoped>
::v-deep #modal-1___BV_modal_outer_ >>> #modal-1 {
    position: absolute !important;
    left: -100px !important;
}
    
</style>