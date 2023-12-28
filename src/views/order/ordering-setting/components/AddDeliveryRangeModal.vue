<template>
    <!-- <el-dialog :title="dialogTitle" :visible.sync="visible" width="60%"> -->
    <Modal v-model="visible" :title="dialogTitle" @cancel="visible = false">
        <div class="d-flex justify-content-start align-content-center flex-wrap">
            <div style="width:59rem;height:500px">
                <GmapMap id="editMap" :center="center" :zoom="zoom">
                    <GmapMarker :position="center"></GmapMarker>
                    <GmapCircle :center="center" :radius="editRadius" :options="editCircleOptions"
                        @radius_changed="circleChange"></GmapCircle>
                </GmapMap>
            </div>
            <div class="ml-8 p-lg-20 p-md-24 p-sm-20 p-xs-12">
                <validation-observer ref="deliveryForm" #default="{ invalid }">
                    <LineTitle :title="$t('deliverArea')" class="mt-1"></LineTitle>
                    <validation-provider #default="{ errors }" :name="$t('deliverArea')" vid="deliveryRange"
                        rules="required|postivedigits">
                        <!-- 配送范围 -->
                        <b-input-group append="miles" class="input-group-merge w-220 mt-1">
                            <b-form-input type="text" v-model="formdata.deliveryRange" id="deliveryRange"
                                @blur="handleRangeChange" onkeyup="value = value.replace(/[^\d.]/g, '')" />
                        </b-input-group>
                        <small class="text-danger w-220" style="display: inline-block;">{{ errors[0] }}</small>
                    </validation-provider>
                    <LineTitle :title="$t('deliveryFee')" class="mt-1"></LineTitle>
                    <validation-provider #default="{ errors }" :name="$t('deliveryFee')" vid="deliveryFee"
                        rules="required|postiveinteger">
                        <!-- 配送费 -->
                        <b-input-group prepend="$" class="input-group-merge w-220 mt-1">
                            <b-form-input type="number" v-model="formdata.deliveryFee" id="deliveryFee"
                                onkeyup="value = (/^\d{1,5}$/).test(value) ? value : value.slice(0,5)" />
                        </b-input-group>
                        <small class="text-danger w-220" style="display: inline-block;">{{ errors[0] }}</small>
                    </validation-provider>
                    <LineTitle :title="$t('deliveryTime')" class="mt-1"></LineTitle>
                    <validation-provider #default="{ errors }" :name="$t('deliveryTime')" vid="deliveryTime"
                        rules="required|positive|integer">
                        <!-- 配送时长 -->
                        <b-input-group :append="$t('minutes')" class="input-group-merge w-220 mt-1">
                            <b-form-input type="text" v-model="formdata.deliveryTime" id="deliveryTime"
                                onkeyup="value = value.replace(/[^\d.]/g, '')" />
                        </b-input-group>
                        <small class="text-danger w-220" style="display: inline-block;">{{ errors[0] }}</small>
                    </validation-provider>
                </validation-observer>
            </div>
        </div>
        <span slot="footer" class="dialog-footer">
            <el-button @click="visible = false">{{ $t('cancel') }}</el-button>
            <el-button type="primary" @click="singleSaveBtn">{{ $t('confirmBtn') }}</el-button>
        </span>
    </Modal>
    <!-- </el-dialog> -->
</template>
<script>
import { mapState } from 'vuex'
import { gmapApi } from 'vue2-google-maps'
export default {
    props: {
        center:{
            type: Object,
            default: {}
        },
        isEdit: {
            type: Boolean,
            default: false
        },
        list: {
            type: Object,
            default: () => { }
        },
        itemIndex: {
            type: [Number, String],
            default: ''
        },
    },
    data() {
        return {
            visible: false,
            editMap: '',
            zoom: 14,
            formdata: {
                deliveryRange: null,
                deliveryFee: null,
                deliveryTime: 30
            },
            editCircleOptions: {
                strokeColor: '#25b2ee',
                strokeOpactiy: 0.9,
                strokeWeight: 2,
                fillColor: '#25b2ee',
                fillOpactiy: 0.2,
                editable: true
            },
            editRadius: 1069.344
        };
    },
    computed: {
        ...mapState('user', ['userInfo', 'merchantDetail']),
        google: gmapApi,
        dialogTitle() {
            return this.isEdit ? this.$t('editDelivery') : this.$t('deliverArea')
        }
    },
    watch: {
        list(newVal) {
            if (newVal) {
                this.formdata = []
                this.formdata = JSON.parse(JSON.stringify(newVal))
            }
        },
        isEdit(newVal) {
            if (!newVal) {
                this.resetForm()
            }
        }
    },

    methods: {
        // handleKeydown(e) {
        //     let num = this.formdata.deliveryFee
        //     const reg = /^\d{1,6}(\.\d{1,2})?$/
        //     const key = e.key
        //     if (!reg.test(num) && key != 'Backspace') {
        //         e.preventDefault();
        //         e.stopPropagation();
        //     } else {

        //     }
        // },
        circleChange(val) {
            this.formdata.deliveryRange = val / 1609.344  // 米转英里
        },
        handleRangeChange(val) {
            this.editRadius = Number(val.target.value * 1609.344)  // mile 转 米
        },
        //编辑地图初始化
        singleMap(val) {

        },
        resetForm() {
            this.formdata.deliveryRange = ''
            this.formdata.deliveryFee = ''
            this.formdata.deliveryTime = 30
            this.$nextTick(() => {
                this.$refs['deliveryForm'].reset()
            });
        },
        // 单个配送范围编辑 确定
        singleSaveBtn() {
            let data;
            this.$refs.deliveryForm.validate().then((success) => {
                if (!success) {
                    return
                }
                if (this.dialogTitle === this.$t('deliverArea')) { // 新增·
                    data = {
                        ...this.formdata,
                        optionId: '',
                        merchantId: this.userInfo.merchantId
                    }
                    this.$emit('addNewRange', data)
                    this.visible = false
                } else if (this.dialogTitle === this.$t('editDelivery')) {
                    data = {
                        ...this.formdata,
                        merchantId: this.userInfo.merchantId
                    }

                    this.$emit('editRange', data, this.itemIndex)
                    this.visible = false
                }
            })

        }


    }
}

</script>

<style lang="scss" scoped>
#editMap {
    width: 100%;
    height: 100%;
}
</style>