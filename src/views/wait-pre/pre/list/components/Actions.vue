<template>
  <!--新建预约-->
  <Modal
    v-model="visible"
    :title="modalTitle"
    @confirm="confirmFun"
    @cancel="visible = false"
  >
    <b-row class="justify-content-center mb-20">
      <b-col lg="6" md="12" sm="12">
        <b-form>
          <!--来源渠道-->
          <b-form-group :label="$t('source')">
            <div class="d-flex">
             <!-- <CheckBtn
                :active="item.active"
                @click="sourceChange(index)"
                v-for="(item, index) in sourceArr" :key="index">
                {{item.label}}
              </CheckBtn>-->
              {{curSource.label}}
            </div>
          </b-form-group>
          <!--到店时间-->
          <b-form-group :label="$t('arrivalTime')">
            <flat-pickr
              v-model="form.reservationTime"
              :config="pickerConfig"
              class="form-control"
            />
          </b-form-group>
          <!--客户名称-->
          <b-form-group :label="$t('customerName')">
            <b-form-input v-model="form.customerName" :placeholder="$t('customerName')"/>
          </b-form-group>
          <!--就餐人数-->
          <b-form-group :label="$t('numberDiners')">
            <b-form-input v-model="form.customerNum" type="number" :placeholder="$t('numberDiners')"/>
          </b-form-group>
          <!--客户电话-->
          <b-form-group :label="$t('customerTelephone')">
            <b-form-input v-model="form.mobile" type="number" :placeholder="$t('customerTelephone')"/>
          </b-form-group>
          <!--桌号-->
          <b-form-group :label="$t('tableType')">
            <b-form-input v-model="form.tableName" :placeholder="$t('tableType')"/>
          </b-form-group>
          <!--预估就餐时长-->
          <b-form-group
            :label="$t('mealTime')">
            <AppendInput :classArr="['w-136', 'input-group-merge']" :appendVal="$t('minutes')" v-model="form.useTime"></AppendInput>
          </b-form-group>
          <!--备注-->
          <b-form-group
            :label="$t('remark')">
            <b-form-textarea
              v-model="form.remark"
              :placeholder="$t('remark')"
              rows="3"
            />
          </b-form-group>
        </b-form>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  import flatPickr from 'vue-flatpickr-component'
  import CheckBtn from '@/components/CheckBtn/CheckBtn'
  import {mapState} from 'vuex'
  import {
    add_new_pre,
    get_reservation_detail,
    update_reservation
  } from '@/api/modules/pre'
  import {timeStamp} from '@/utils/time'
  export default {
    components: {
      flatPickr,
      CheckBtn
    },
    props: {
      actionType: {
        type: String,
        default: 'add'
      },
      rid: {
        type: [String, Number],
        default: ''
      }
    },
    data() {
      return {
        visible: false,
        //当前的来源渠道
        curSource: {},
        form: {
          reservationTime: Date.now(),
          customerName: '',
          customerNum: '',
          mobile: '',
          tableName: '',
          remark: '',
          useTime: ''
        },
        pickerConfig: {
          enableTime: true,
          // dateFormat: 'U',//data变成时间戳
          altFormat: 'Y-m-d h:i K',	//选择时显示的时间
          dateFormat: 'Y-m-d h:i K',
          defaultDate: Date.now(),
          disable:[{from:'2020-01-25',to:'2020-01-30'}],
          static: true,
          // allowInput: true,
          // altInput: true
        }
      }
    },
    computed: {
      ...mapState('user', ['userInfo']),
      ...mapState('pre', ['sourceOption']),
      modalTitle() {
        return this.actionType === 'add' ? this.$t('newReservation') : this.$t('editReservation')
      }
    },
    watch: {
      rid(newVal) {
        if(this.actionType === 'add') {
          return
        }
        get_reservation_detail({rId: newVal}).then((res) => {
          for (let key in res){
            if(key === 'useTime'){
              this.form[key] = res[key] ? String(res[key]) : ''
            }else {
              this.form[key] = res[key] || ''
            }
          }
          this.curSource = this.sourceOption.find(item => item.value == res.joinType)
        })
      }
    },
    methods: {
      // sourceChange(index) {
      //   this.sourceArr = this.sourceArr.map((item, i) => {
      //     item.active = false
      //     if (index === i) {
      //       item.active = true
      //     }
      //     return item
      //   })
      // },
      confirmFun() {
        const {form} = this
        let params = {
          mobile: form.mobile,
          merchantId: this.userInfo.merchantId,
          customerNum: form.customerNum,
          remark: form.remark,
          reservationTime: typeof form.reservationTime === 'number' ? form.reservationTime : timeStamp(form.reservationTime),
          tableName: form.tableName,
          useTime: form.useTime || 0
        }
        if(this.actionType === 'add') {
          params.openSmsPush = 1
          params.username = form.customerName
          this.addNewPreFun(params)
        }else {
          params.customerName = form.customerName
          params.rid = this.rid
          this.editPreFun(params)
        }
      },
      addNewPreFun(params) {
        add_new_pre(params).then(() => {
          this.visible = false
          let pagination =  {
            pageSize: 20,
            pageNum: 1
          }
          this.$bus.$emit('updatePreList', pagination)
          this.$message.success()
        })
      },
      editPreFun(params) {
        update_reservation(params).then(() => {
          this.visible = false
          this.$message.success()
          this.$bus.$emit('updatePreList')
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-flatpicker.scss';

  ::v-deep .input-group-text {
    color: #999999;
  }
</style>
