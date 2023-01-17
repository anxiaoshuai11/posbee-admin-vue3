<template>
  <Modal
    v-model="visible"
    title="新建预约"
    noCloseOnBackdrop
    @confirm=""
    @cancel="visible = false"
  >
    <b-row class="justify-content-center">
      <b-col lg="6" md="12" sm="12">
        <b-form>
          <!--来源渠道-->
          <b-form-group label="来源渠道">
            <div class="d-flex">
              <div
                class="source pt-8 pb-8 pl-16 pr-16 font-small-2 color999"
                :class="item.active ? 'source-active' : ''"
                @click="sourceChange(index)"
                v-for="(item, index) in sourceArr" :key="index">
                {{item.text}}
              </div>
            </div>
          </b-form-group>
          <!--到店时间-->
          <b-form-group label="到店时间">
            <flat-pickr
              v-model="arrive.date"
              :config="pickerConfig"
              class="form-control"
            />
          </b-form-group>
          <!--客户名称-->
          <b-form-group label="客户名称">
            <b-form-input placeholder="客户名称"/>
          </b-form-group>
          <!--就餐人数-->
          <b-form-group label="就餐人数">
            <b-form-input type="number" placeholder="就餐人数"/>
          </b-form-group>
          <!--客户电话-->
          <b-form-group label="客户电话">
            <b-form-input placeholder="客户电话"/>
          </b-form-group>
          <!--桌号-->
          <b-form-group label="桌号">
            <b-form-input placeholder="客户电话"/>
          </b-form-group>
          <!--预估就餐时长-->
          <b-form-group
            label="预估就餐时长">
            <AppendInput appendVal="分钟" v-model="from.mins"></AppendInput>
          </b-form-group>
          <!--商家备注-->
          <b-form-group
            label="商家备注">
            <b-form-textarea
              placeholder="商家备注"
              rows="3"
            />
          </b-form-group>
        </b-form>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  import Modal from '@/components/Modal/Modal'
  import flatPickr from 'vue-flatpickr-component'
  import AppendInput from '@/components/AppendInput/AppendInput'

  export default {
    components: {
      Modal,
      flatPickr,
      AppendInput
    },
    data() {
      return {
        visible: false,
        sourceArr: [
          {text: '线上预约', active: true},
          {text: '门店预约', active: false},
        ],
        arrive: {
          date: '',
          time: ''
        },
        from: {
          customerName: '',
          mins: ''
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
    methods: {
      sourceChange(index) {
        this.sourceArr = this.sourceArr.map((item, i) => {
          item.active = false
          if (index === i) {
            item.active = true
          }
          return item
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-flatpicker.scss';

  .source {
    border: 1px solid #E6E6E6;
    border-radius: 0.28rem;
    cursor: pointer;
    padding-top: 0.42rem;
    padding-bottom: 0.42rem;
    margin-right: 1.14rem;
  }

  .source-active {
    background-color: #31C989;
    color: #ffffff;
    border: none;
  }

  ::v-deep .input-group-text {
    color: #999999;
  }
</style>
