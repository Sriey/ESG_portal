
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Leaf, Target, Users, Shield, TrendingUp, Globe } from 'lucide-react';

export default function About() {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <img src="src/components/ui/Granules_logo_1.png" alt="" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900">Granules INDIA</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Transforming for the greater good
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center text-green-700">
              <Target className="mr-2 h-5 w-5" />
              Our Purpose
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
             Deeply rooted in our hearts, our purpose drives us to responsibly heal lives through pioneering green science. With a strong commitment to environmental stewardship, we strive to integrate sustainability and growth in our journey.
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center text-blue-700">
              <Users className="mr-2 h-5 w-5" />
              Our Vision
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              With ambition that creates change exceeding far beyond our horizons, our vision inspires us to push boundaries and redefine possibilities.
            </p>
          </CardContent>
        </Card>

        <Card className="border-purple-200">
          <CardHeader>
            <CardTitle className="flex items-center text-purple-700">
              <Shield className="mr-2 h-5 w-5" />
              Our Values
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              Our core values act as our moral guide, shaping our actions towards our colleagues and clients. They represent our shared ethical principles, ensuring accountability and maintaining the highest standards of behavior.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="mr-2 h-5 w-5" />
            Our Views
          </CardTitle>
          <CardDescription>
            Comprehensive ESG data management capabilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-lg text-gray-900"></h3>
              <ul className="space-y-2">
                <li className="flex items-center">
                  <Badge variant="outline" className="mr-2">Purpose</Badge>
                  Healing lives responsibly through pioneering green science.
                </li>
                <li className="flex items-center">
                  <Badge variant="outline" className="mr-2">Vision</Badge>
                  To establish ourselves as a world leader in green chemical and pharmaceutical industry by harnessing cutting-edge technologies to enhance quality of life.
                </li>
                <li className="flex items-center">
                  <Badge variant="outline" className="mr-2">Value</Badge>
                  Challenginf Limits
                </li>
                <li className="flex items-center">
                  <Badge variant="outline" className="mr-2">Value</Badge>
                  Futuristic Thinking
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              
              <ul className="space-y-2">
                <li className="flex items-center">
                  <Badge variant="outline" className="mr-2">Workforce</Badge>
                  Empowering Employees
                </li>
                <li className="flex items-center">
                  <Badge variant="outline" className="mr-2">Product</Badge>
                  Quality EverywhereS
                </li>
                <li className="flex items-center">
                  <Badge variant="outline" className="mr-2">Value</Badge>
                 Environmental Stewardship 
                </li>
                
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="mr-2 h-5 w-5" />
            Granules in Snapshot
          </CardTitle>
          <CardDescription>
            Supporting sustainable development goals worldwide
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">69</div>
              <p className="text-gray-600">ANDAs Approvals</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">15%</div>
              <p className="text-gray-600">Growth in Revenue 5 years CAGR</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">300+</div>
              <p className="text-gray-600">Customers Globally</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">10</div>
              <p className="text-gray-600">Manufacturing Facilities</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">6525+</div>
              <p className="text-gray-600">Employees Globally</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-r from-green-50 to-green-100">
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <h3 className="text-2xl font-bold text-green-800">Global Manufacturer of Cost-Effective Pharmaceutials</h3>
            <p className="text-green-700">
              Join leading organizations in their journey towards sustainable operations in providing a better tomorrow.
            </p>
            <p className="text-sm text-green-600">
              Contact Us
              <address>
                <p>15th Floor, Granules Tower, Botanical Garden Road, Kondapur, Hyderabad – 500084, Telangana, India.
CIN: L24110TG1991PLC012471</p>
                <p>
                  Telephone: +914023115145
                </p>
                <p>
                  Email id: mail@granulesindia.com
                </p>
                <p>
                  Website : www.granulesindia.com
                </p>
              </address>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
