<template>
  <PSidebar
    style="background-color: #ffffff"
    :visible.sync="visible"
    title="导入导出"
    :cancelFun="cancelFun"
  >
    <div class="pt-20 popWrp">
      <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" removePaddingX>
        <template slot="right">
          <b-button
            @click=""
            class=""
            variant="success"
          >导出菜单
          </b-button>
        </template>
      </Tab>
      <div class="d-flex flex-column align-items-center mt-10vh" v-if="step === 1">
        <PDragUpload ref="PDragUpload" :fileList.sync="fileList"></PDragUpload>
        <div class="mt-40">
          <span>请根据模版格式导入餐品，</span>
          <a href="https://s3.us-east-2.amazonaws.com/www.posbee.com/uploadExcel/template/%E5%AF%BC%E5%85%A5%E8%8F%9C%E5%8D%95.xlsx">下载Excel模版</a>
        </div>
        <b-button class="px-40 mt-90" variant="primary" :disabled="nextDisabled" @click="step = 2">上传并继续</b-button>
      </div>
      <div class="d-flex flex-column align-items-center mt-10vh" v-if="step === 2">
        <div>
          <div class="font-medium-2 font-weight-bolder">文件名称：{{fileName}}</div>
          <div class="d-flex align-items-center my-40">
            <span class="mr-24">导入方式：</span>
            <b-form-group class="m-0">
              <b-form-radio-group
                v-model="importMode"
                :options="modeOptions"
                class=""
              />
            </b-form-group>
          </div>
          <div class="color999">
            <div>1、如果您选择"过滤同名数据"，后台中有同名数据时，则上传文件后，后台中相同菜单项信息均不会更新。</div>
            <div class="mt-20">2、如果您选择“更新同名数据”，后台中有同名数据时，则上传文件后，后台中相同菜单项信息均会更新与文件内容一致。</div>
          </div>
          <div class="text-danger mt-40">* 餐品、口味加料库：如果后台中已存在多个同名餐品或口味加料库则需要手动选择您所要更新的数据。</div>
        </div>
        <div style="margin-top: 120px">
          <b-button class="w-120 cancel-btn" variant="outline-primary" @click="step = 1">上一步</b-button>
          <b-button class="w-120 ml-40"  variant="primary" @click="importFun">导入</b-button>
        </div>
      </div>
    </div>
  </PSidebar>
</template>

<script>

  export default {
    data() {
      this.modeOptions = [
        { text: 'First radio', value: 1 },
        { text: 'Second radio', value: 2 },
      ]
      return {
        visible: true,
        tabArr: [
          { text: '导入菜单'},
          { text: '导入餐品图片'}
        ],
        activeIndex: 0,
        fileList: [],
        //当前步骤
        step: 1,
        importMode: 1
      }
    },
    computed: {
      fileName() {
        return this.fileList[0]?.name
      },
      nextDisabled() {
        return !(this.fileList[0] && this.fileList[0].hasOwnProperty('name'))
      }
    },
    methods: {
      cancelFun() {
        this.visible = false
      },
      importFun() {
        this.$refs.PDragUpload.commonUpload((val) => {

        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .popWrp{
    width: 100%;
    padding-left: 120px;
    padding-right: 120px;
    box-sizing: border-box;
  }
  .mt-90{
    margin-top: 90px;
  }
  .mt-10vh{
    margin-top: 10vh;
  }
</style>
