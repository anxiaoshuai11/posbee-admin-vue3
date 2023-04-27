<template>
  <div class="default-card mt-12 py-40">
    <div class="color333 font-weight-bolder font-medium-4 mb-24 px-40">价格&税</div>
    <b-form-group class="px-40">
      <b-form-radio-group
        v-model="radioValue"
        :options="options"
        class="demo-inline-spacing"
        name="radio-inline"
      />
    </b-form-group>
    <!--单规格-->
    <b-row v-show="radioValue === 1" class="px-40 mx-0">
      <b-col lg="2" md="6" sm="12">
        <b-input-group
          prepend="$"
          append=""
          class="input-group-merge"
        >
          <b-form-input placeholder="" />
        </b-input-group>
      </b-col>
    </b-row>
    <!--多规格-->
    <b-row v-show="radioValue === 2" class="px-40 mx-0">
      <b-col lg="6" md="6" sm="12">
        <b-table
          class="w-100 mt-20 mb-0 border-e6e6e6"
          :items="priceTable"
          responsive="lg"
          :fields="priceColumns"
          show-empty
          primary-key="id"
          :empty-text="$t('tableNoData')"
        >
          <template #cell(specification)="{item, index}">
            <b-form-input placeholder="如：小份、中份，大份" />
          </template>
          <template #cell(price)="{item, index}">
            <b-input-group
              prepend="$"
              append=""
              class="input-group-merge"
            >
              <b-form-input placeholder="输入价格" />
            </b-input-group>
          </template>
          <template #cell(actions)="{item, index}">
            <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="deleteFun">{{$t('delete')}}</b-button>
          </template>
        </b-table>
        <div class="w-100 h-76 d-flex align-items-center justify-content-start">
          <b-button style="min-width: 200px;"  variant="outline-primary" @click="">添加规格</b-button>
        </div>
      </b-col>
    </b-row>
    <!--指定时间价格-->
    <b-row v-show="radioValue === 3" class="mt-32 px-40 mx-0">
      <b-col lg="3" md="12" sm="12" class="d-flex align-items-center">
        <div class="mr-20 ws-noWrp">基础价格</div>
        <b-input-group
          prepend="$"
          append=""
          class="input-group-merge"
        >
          <b-form-input placeholder="" />
        </b-input-group>
      </b-col>
    </b-row>
    <b-row v-show="radioValue === 3" class="mt-32 px-40 mx-0">
      <b-col lg="6" md="12" sm="12">
        <div>时间价格</div>
        <b-table-simple
          class="w-100 mb-0 border-e6e6e6 mt-16"
          responsive="lg"
          show-empty
          primary-key="id"
          :empty-text="$t('tableNoData')"
        >
          <template #cell(actions)="{item, index}">

          </template>
          <b-thead>
            <b-tr>
              <b-th>天</b-th>
              <b-th>时间</b-th>
              <b-th>价格</b-th>
              <b-th>操作</b-th>
            </b-tr>
          </b-thead>
          <b-tbody>
            <b-tr v-for="(item, index) in timeTable" :key="index">
              <b-td>{{item.day}}</b-td>
              <b-td>{{item.time}}</b-td>
              <b-td>{{item.price}}</b-td>
              <b-th rowspan="999" v-if="index === 0">
                <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="deleteFun">编辑</b-button>
                <b-button variant="flat-primary" class="p-0 ws-noWrp ml-40" @click="deletePriceTimeFun">{{$t('delete')}}</b-button>
              </b-th>
            </b-tr>
          </b-tbody>
        </b-table-simple>
      </b-col>
    </b-row>
    <div class="line mt-40"></div>
    <b-row class="mt-40 px-40 mx-0 mb-20">
      <b-col lg="8" md="8" sm="12">
        <span class="font-weight-bolder font-medium-2">继承父级税设置</span>
      </b-col>
      <b-col lg="4" md="4" sm="12" class="d-flex justify-content-end">
        <b-button variant="outline-primary">管理税</b-button>
      </b-col>
    </b-row>
    <b-row class="px-40 mx-0 mb-20">
      <b-col>
        <b-form-group>
          <b-form-radio
            class="h-40"
            v-model="inheritValue"
            name="some-radios"
            :value="1"
          >
            <div class="d-flex">
              <span>是</span>
              <div id="tax-tip" class="popover-icon ml-8"></div>
            </div>
          </b-form-radio>
          <b-form-radio
            v-model="inheritValue"
            name="some-radios"
            :value="2"
          >
            否，需要独立做配置
          </b-form-radio>
        </b-form-group>
      </b-col>
    </b-row>
    <b-row class="px-40 mx-0">
      <b-col lg="5" md="6" sm="12" class="d-flex bgFAFAFF py-24 pl-20">
        <b-form-checkbox
          class="mr-28"
          v-for="(item, index) in taxOptions"
          v-model="taxChecked"
          :value="item.value"
          :key="index"
          :disabled="item.disabled"
          @change="taxChangeFun"
        >
          {{item.text}}
        </b-form-checkbox>
      </b-col>
    </b-row>
    <b-popover
      target="tax-tip"
      triggers="hover"
      placement="top"
    >
      <span>该餐品关联了2个分组及对应的配置：DRINKS/Wine/Bottle/Red Wine（税1、税2）；DRINKS/Wine/Bottle/Red Wine（税1、税2）。</span>
    </b-popover>
  </div>
</template>

<script>

  export default {
    data() {
      this.options = [
        { text: '单规格价格', value: 1 },
        { text: '多规格价格', value: 2 },
        { text: '指定时间价格', value: 3 }
      ]
      this.priceColumns = [
        //选项标题
        { key: 'specification', label: '规格选项'},
        { key: 'price', label: '价格'},
        //操作
        { key: 'actions' , label: this.$t('actions')},
      ]
      return {
        radioValue: 3,
        priceTable: [
          {specification: '12212', price: '速度是2'}
        ],
        timeTable: [
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'}
        ],
        //继承父级税收设置
        inheritValue: 1,
        //税收独立配置
        taxChecked: [],
        taxOptions: [
          {text: '税1 (5.61%)', value: 1, disabled: false},
          {text: '税2 (5.61%)', value: 2, disabled: false},
          {text: '免税', value: 3, disabled: false}
        ]
      }
    },
    watch: {
      inheritValue(newVal) {
        this.taxOptions = this.taxOptions.map(item => {
          item.disabled = newVal === 1
          return item
        })
      }
    },
    methods: {
      deletePriceTimeFun() {
        this.$bus.$emit('confirmModal', {
          visible: true,
          content: '确定删除吗？',
          confirmCallback: () => {

          }
        })
      },
      deleteFun() {

      },
      taxChangeFun(val) {
        if(val[val.length - 1] === 3){
          this.taxChecked = [3]
        }else {
          this.taxChecked = val.filter(item => item !== 3)
        }
      }
    }
  }

</script>

<style lang="scss" scoped>
  .h-76{
    height: 76px;
  }
  .h-40{
    height: 40px;
  }
  ::v-deep .custom-radio{
    margin-top: 20px;
  }
</style>
